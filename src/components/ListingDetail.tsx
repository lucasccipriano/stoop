"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import type { Listing } from "@/data/listings";
import { formatPrice } from "@/lib/format";
import { ArrowLeftIcon, CheckIcon } from "@/components/icons";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { categoryLabel, conditionLabel } from "@/lib/i18n";
import { getOrCreateConversation } from "@/lib/messages-db";
import { postOfferVerdict } from "@/lib/offers";
import { pickupChipsForListing } from "@/lib/sell-draft";
import OfferSheet from "@/components/OfferSheet";

// Leaflet needs the browser: the map loads client-only.
const PickupMap = dynamic(() => import("@/components/PickupMap"), {
  ssr: false,
});

/**
 * Detail (2b, node 24:5396 + 3b, node 34:1007) — made the same as
 * the preview (16a, node 121:1835) on Lucas's call, 2026-12-11:
 * the preview is "what buyers will see", so the detail shows the
 * same hero carousel, the same solid-white top bar, the same
 * sheet blocks (title + price, SELLER + description, DETAILS,
 * map, seller card) with the preview's 12px gaps, and the same
 * "Open to offers" rule. What stays the detail's own: the footer
 * actions (Make an offer / Ask seller instead of Edit / Upload
 * item), the top bar's title (the listing's name, not "Preview")
 * and status, the seller's rating line when the listing has one
 * (the preview shows the account's @handle / since year — the
 * listing carries no handle), and no "Nothing is public yet"
 * chip (buyers never see it).
 *
 * Hero 390×522 with a carousel pager; bottom sheet overlapping
 * the hero by 67px, top radii 28, padding 24/20; footer "Rodapé"
 * with "Make an offer" (secondary, 155px) and "Ask seller"
 * (primary, flex-1).
 *
 * Parallax hero (Lucas, 2026-12-10): on mobile the photo stays fixed
 * behind while the bottom sheet rises over it. Figma shows a
 * scroll-shrink between 2b and 3b, but the photo does NOT shrink
 * (Lucas: keep the parallax, no need to shrink the photo). On
 * desktop the grid layout has no sheet-over-hero, so the hero
 * stays put.
 *
 * Figma corrections / decisions (see DECISIONS.md):
 * - 2b has NO top bar; 3b (the scrolled state) has one. The build shows
 *   a top bar from the start — a web page needs a back button.
 *   It is solid white now, like the preview (the gradient scrim
 *   is gone).
 * - The Description section's overline reads "About" in Figma 2b
 *   and "Seller" in the preview — the detail follows the preview
 *   ("Seller") since 2026-12-11.
 * - Figma has no save/share button on Detail; saving happens from Home
 *   / See all (heart on the card).
 * - "Open to offers" is shown when the item is Available and the
 *   seller let Boxie handle offers (same rule as the preview).
 * - The pager is a pale-green pill (#EFF4DA) with olive dots
 *   (#4F6B2E first, #4F5B2E at 40% the rest), 56×20, 79px
 *   above the hero bottom — not the white pill with ink dots
 *   the 2026-12-09 audit read.
 * - The sheet has no shadow in Figma; the 2026-12-09 build added one.
 *   It is removed. Sheet blocks are 12px apart, like the preview
 *   (the 2026-12-10 1:1 pass read 20px from Figma 2b; the
 *   preview's 12px wins since the detail follows the preview).
 */
export default function ListingDetail({ listing }: { listing: Listing }) {
  const { t, lang } = useLanguage();
  const { user, profile } = useAuth();
  const router = useRouter();
  const [showToast, setShowToast] = useState(false);
  const [showOffer, setShowOffer] = useState(false);
  // Chat failed to open (Lucas, 2026-12-11): the buttons used to
  // fall back to the inbox silently when the conversation could
  // not be created (most often because messages.sql was not run
  // yet), so tapping looked like nothing happened. Now the
  // detail stays put and says why, instead of landing on an
  // empty inbox.
  const [chatError, setChatError] = useState(false);

  // Hero carousel — same as the preview (Lucas, 2026-12-11):
  // every photo, one per swipe, snap-aligned; the pager dots
  // follow the photo in view and are tappable.
  const heroRef = useRef<HTMLDivElement>(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const heroPhotos =
    listing.photos && listing.photos.length > 0
      ? listing.photos
      : [listing.image];
  function onHeroScroll() {
    const el = heroRef.current;
    if (!el || el.clientWidth === 0) return;
    setHeroIndex(Math.round(el.scrollLeft / el.clientWidth));
  }
  function scrollHeroTo(i: number) {
    const el = heroRef.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  }

  // Real chat (Lucas, 2026-12-11): the footer opens a conversation
  // with the listing's real seller. Your own listing has no footer
  // (you manage it from Your listings). Every real listing carries
  // its seller's account id (sellerId, set on publish and
  // backfilled for older local listings), so the buttons are
  // enabled and go to that seller's chat; a listing without one
  // (e.g. a guest's local publish) has them disabled.
  const isOwnListing = Boolean(
    user && listing.sellerId && user.id === listing.sellerId,
  );
  const canMessage = Boolean(listing.sellerId) || listing.id === "1";
  // "Make an offer" only exists when the seller accepts
  // offers (step 3's "Let Boxie handle offers"); with offers
  // off, the footer keeps only "Ask seller", full width
  // (Lucas, 2026-12-11). Same rule as the "Open to offers"
  // tag above and the chat item card.
  const offersOpen = listing.handleOffers !== false;

  // A5 · De volta ao anúncio: after the onboarding flow the listing
  // comes back with ?signedIn=1 and shows the "You're in" toast.
  // The flag is stripped from the URL so a reload does not re-show it.
  // (The state updates run in timers, not synchronously in the effect.)
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("signedIn") !== "1") {
      return;
    }
    const showTimer = window.setTimeout(() => setShowToast(true), 0);
    const hideTimer = window.setTimeout(() => setShowToast(false), 3500);
    const url = new URL(window.location.href);
    url.searchParams.delete("signedIn");
    window.history.replaceState(null, "", url.toString());
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  // Back goes to the page the user came from (Home, Explore,
  // Favourites, Boxie results, Your listings…) — not always to
  // Explore (Lucas, 2026-12-10). A fresh tab / direct link has
  // no previous page in this tab, so it falls back to Explore.
  function goBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/explorar");
    }
  }

  // Flow A: messaging the seller needs an account. Logged out, the
  // footer buttons go to Login (and back here); logged in, they open
  // the chat as before. The seller's first name personalises the
  // login heading ("Log in to message João").
  async function goToChat() {
    if (!user) {
      const returnTo = `/anuncio/${listing.id}`;
      router.push(
        `/login?returnTo=${encodeURIComponent(returnTo)}&seller=${encodeURIComponent(listing.seller.split(" ")[0])}`,
      );
      return;
    }
    // Real listing: find or create the conversation with its
    // seller and open it. If the chat tables are not set up yet
    // (messages.sql not run), the conversation cannot be
    // created — say so on the detail instead of landing on an
    // empty inbox, where tapping looked like nothing happened
    // (Lucas, 2026-12-11).
    if (listing.sellerId) {
      const buyerName =
        profile?.full_name ?? profile?.username ?? user.email ?? "You";
      const conv = await getOrCreateConversation(
        listing,
        user.id,
        buyerName,
      );
      if (conv) {
        router.push(`/mensagens/${conv.id}`);
      } else {
        setChatError(true);
      }
      return;
    }
    // Mock TONSTAD desk: the João demo thread (pickup simulation).
    router.push("/mensagens/joao");
  }

  // "Make an offer" opens the sheet (Lucas, 2026-12-11): the
  // buyer picks a preset (10% / 20% off) or a custom price and
  // submits. The offer is posted in the chat with the seller,
  // and the sheet's Offer button takes the buyer there. Logged
  // out, it goes to Login first (and back here), like Ask seller.
  function openOffer() {
    if (!user) {
      const returnTo = `/anuncio/${listing.id}`;
      router.push(
        `/login?returnTo=${encodeURIComponent(returnTo)}&seller=${encodeURIComponent(listing.seller.split(" ")[0])}`,
      );
      return;
    }
    setShowOffer(true);
  }

  // Submit an offer (Lucas, 2026-12-11): the offer is posted in
  // the chat with the seller, then Boxie answers in the same
  // thread (postOfferVerdict, shared with the chat card). An
  // accepted offer opens the chat on the day picker, so the
  // buyer chooses from the seller's available days straight
  // away (Figma 3d/4d).
  async function submitOffer(offerCents: number) {
    setShowOffer(false);
    setChatError(false);
    if (!user || !listing.sellerId) {
      setChatError(true);
      return;
    }
    const buyerName =
      profile?.full_name ?? profile?.username ?? user.email ?? "You";
    const conv = await getOrCreateConversation(
      listing,
      user.id,
      buyerName,
    );
    if (!conv) {
      // Chat tables not set up yet (messages.sql not run): say
      // so on the detail instead of landing on an empty inbox
      // (Lucas, 2026-12-11).
      setChatError(true);
      return;
    }
    const hasPickupDays = pickupChipsForListing(listing, lang).length > 0;
    const { accepted } = await postOfferVerdict({
      conversationId: conv.id,
      buyerId: user.id,
      listing,
      offerCents,
      hasPickupDays,
      t,
    });
    router.push(
      accepted && hasPickupDays
        ? `/mensagens/${conv.id}?pickup=1`
        : `/mensagens/${conv.id}`,
    );
  }

  const shortTitle = listing.title.split(" - ")[0];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: listing.title,
    description: listing.description,
    image: listing.image,
    offers: {
      "@type": "Offer",
      price: (listing.priceCents / 100).toFixed(2),
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/UsedCondition",
    },
  };

  const detailRows: [string, string][] = [
    [
      t("detail.cat"),
      listing.category === "Sideboards"
        ? `${categoryLabel("Storage", lang)} › ${categoryLabel(listing.category, lang)}`
        : categoryLabel(listing.category, lang),
    ],
    [
      t("detail.cond"),
      listing.condition === "Good"
        ? t("preview.goodChip")
        : listing.conditionNote
          ? `${conditionLabel(listing.condition, lang)}, ${listing.conditionNote}`
          : conditionLabel(listing.condition, lang),
    ],
    // Brand only when it is identifiable (Lucas, 2026-12-11):
    // an empty brand showed a bare "Brand" row.
    ...(listing.brand
      ? [[t("detail.brand"), listing.brand] as [string, string]]
      : []),
    ...(listing.weightKg
      ? [[t("detail.weight"), `${listing.weightKg} kg`] as [string, string]]
      : []),
    ...(listing.dimensions
      ? [[t("detail.dims"), listing.dimensions] as [string, string]]
      : []),
    ...(listing.pickup
      ? [[t("detail.pickup"), listing.pickup] as [string, string]]
      : []),
    [t("detail.location"), listing.location],
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto w-full max-w-[560px] pb-28 md:max-w-5xl">
        <div className="md:grid md:grid-cols-2 md:gap-8 md:px-4 md:pt-8">
          {/* Hero — full-bleed on mobile (the container has no padding) */}
          <div className="relative max-md:sticky max-md:top-0 max-md:z-0">
            {/* Hero carousel — same as the preview: every photo,
                one per swipe, snap-aligned. */}
            <div
              ref={heroRef}
              onScroll={onHeroScroll}
              className="flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {heroPhotos.map((p, i) => (
                <Image
                  key={`${i}-${p.slice(-24)}`}
                  src={p}
                  alt={listing.imageAlt}
                  width={1200}
                  height={900}
                  priority={i === 0}
                  unoptimized={p.startsWith("data:")}
                  className="aspect-[390/522] w-full shrink-0 snap-center object-cover md:aspect-[4/3] md:rounded-3xl"
                />
              ))}
            </div>
            {/* Top bar — solid white like the preview (the gradient
                scrim is gone). */}
            <div className="absolute inset-x-0 top-0 bg-white">
              <div className="flex items-center gap-2 px-3 py-1.5">
                <button
                  type="button"
                  onClick={goBack}
                  aria-label={t("detail.back")}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink hover:bg-line-subtle"
                >
                  <ArrowLeftIcon className="h-5 w-5" />
                </button>
                <div className="flex min-w-0 flex-1 flex-col items-center">
                  <p className="w-full truncate text-center text-[15px] font-semibold leading-5 text-ink">
                    {shortTitle}
                  </p>
                  <p className="text-xs leading-4 text-ink">{listing.status}</p>
                </div>
                <span className="w-11 shrink-0" aria-hidden="true" />
              </div>
            </div>
            {/* Carousel pager — pale-green pill with olive dots
                (Figma Hero 30:7772: 56×20 at top 423 of the 522
                hero, first dot #4F6B2E, the rest #4F5B2E at 40%).
                The 2026-12-09 audit read it as a white pill with
                ink dots — it is not. The dots are tappable and
                follow the photo in view, like the preview. */}
            <div
              className="absolute bottom-[79px] left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#EFF4DA] px-1.5 py-1.5 md:bottom-4"
              aria-label={t("detail.photos")}
            >
              {heroPhotos.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => scrollHeroTo(i)}
                  aria-label={`${t("detail.photos")} ${i + 1}`}
                  aria-current={i === heroIndex}
                  className={`h-2 w-2 rounded-full ${i === heroIndex ? "bg-[#4F6B2E]" : "bg-[#4F5B2E]/40"}`}
                />
              ))}
            </div>
          </div>

          {/* Bottom sheet — the preview's blocks and 12px gaps
              (see the header comment): title + price, SELLER +
              description, DETAILS, map, seller card. */}
          <section
            aria-label={t("detail.listingDetails")}
            className="relative z-10 -mt-[67px] flex flex-col gap-3 rounded-t-[28px] bg-white px-5 py-6 md:mt-0 md:rounded-3xl"
          >
            <div className="flex flex-col gap-3 border-b border-line pb-3">
              <h1 className="text-2xl font-medium leading-[30px] tracking-[-0.48px] text-ink">
                {listing.title}
              </h1>
              <p className="flex items-baseline gap-2">
                <span className="text-2xl font-medium leading-[30px] text-ink">
                  {formatPrice(listing.priceCents)}
                </span>
                {/* "Open to offers" only when the seller let Boxie
                    handle offers (Lucas, 2026-12-11) — the preview
                    must not promise it otherwise. Listings from
                    before the toggle existed have no value, and the
                    draft defaults it to on, so only an explicit
                    off hides it. */}
                {listing.status === "Available" && listing.handleOffers !== false && (
                  <span className="text-[13px] leading-[18px] text-ink-secondary">
                    {t("detail.openToOffers")}
                  </span>
                )}
              </p>
            </div>

            <div className="flex flex-col gap-1.5 border-b border-line pb-3">
              <p className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
                {t("preview.seller")}
              </p>
              <p className="text-sm leading-5 text-ink">
                {listing.description}
              </p>
            </div>

            <div className="flex flex-col gap-1.5 pb-1">
              <p className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
                {t("detail.details")}
              </p>
              <dl>
                {detailRows.map(([label, value]) => (
                  <div key={label} className="flex gap-3 py-1">
                    <dt className="w-[100px] shrink-0 text-sm leading-5 text-ink-secondary">
                      {label}
                    </dt>
                    <dd className="flex-1 text-sm leading-5 text-ink">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Pickup map (Lucas, 2026-12-10): Leaflet + CARTO,
                area circle only — no exact pin. Hidden when the
                listing has no coordinates (e.g. published before
                the map, or a guest publish without location). */}
            {listing.latitude != null && listing.longitude != null && (
              <div className="flex flex-col gap-1.5 pb-1">
                <p className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
                  {t("detail.pickupMap")}
                </p>
                <div className="relative z-0">
                  <PickupMap
                    latitude={listing.latitude}
                    longitude={listing.longitude}
                  />
                </div>
                <p className="text-sm leading-5 text-ink-secondary">
                  {t("detail.pickupMapArea", { place: listing.location })}
                </p>
              </div>
            )}

            <div className="flex items-center gap-4 border-t border-line pt-3">
              {listing.sellerAvatar ? (
                <Image
                  src={listing.sellerAvatar}
                  alt={listing.seller}
                  width={56}
                  height={56}
                  className="h-14 w-14 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-tile-blush text-2xl font-medium text-ink"
                >
                  {listing.seller.charAt(0)}
                </span>
              )}
              <div>
                <p className="text-base font-medium leading-[22px] text-ink">
                  {listing.seller}
                </p>
                <p className="text-sm leading-5 text-ink-secondary">
                  {listing.sellerRating
                    ? t("detail.sellerLine", {
                        rating: listing.sellerRating.toFixed(1),
                        sales: listing.sellerSales ?? 0,
                      })
                    : t("detail.since", {
                        year: listing.sellerSince,
                        location: listing.location,
                      })}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Footer actions (Rodapé, 2b/3b): the buttons are full
          width (flex-1 each) with 16px side padding, not the
          Figma 155px/187px fixed widths (Lucas, 2026-12-11 —
          same change as the preview footer). Fixed, replaces
          the bottom nav here. Hidden on your own listing;
          disabled when the seller has no account to message
          (mock catalogue). */}
      {!isOwnListing && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line-focus bg-white shadow-[0_-6px_24px_rgba(42,33,27,0.06)]">
          <div className="mx-auto flex max-w-[560px] gap-3 px-4 pb-6 pt-[9px] md:max-w-5xl">
            {offersOpen && (
              <button
                type="button"
                onClick={openOffer}
                disabled={!canMessage}
                className="flex h-14 flex-1 items-center justify-center rounded-full border border-line px-6 text-base font-semibold text-ink hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
              >
                {t("detail.makeOffer")}
              </button>
            )}
            <button
              type="button"
              onClick={goToChat}
              disabled={!canMessage}
              className="flex h-14 flex-1 items-center justify-center rounded-full bg-ink px-6 text-base font-semibold text-white hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-ink"
            >
              {t("detail.askSeller")}
            </button>
          </div>
        </div>
      )}

      {/* A5 toast: "You're in" — ink pill with a green check, shown
          once after the onboarding flow returns to the listing. */}
      {showToast && (
        <div
          role="status"
          className="pointer-events-none fixed inset-x-0 bottom-[118px] z-50 flex justify-center px-4"
        >
          <span className="flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-[15px] font-medium text-white shadow-[0_8px_20px_rgba(42,33,27,0.25)]">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-success text-white">
              <CheckIcon className="h-3 w-3" />
            </span>
            {t("auth.signedInToast")}
          </span>
        </div>
      )}

      {/* Chat could not be opened (Lucas, 2026-12-11): tapping
          "Ask seller" / "Make an offer" used to land on an empty
          inbox with no explanation when the conversation could
          not be created. The notice stays on the detail and
          dismisses on tap, so the user can retry after running
          the SQL. */}
      {chatError && (
        <div
          role="alert"
          className="fixed inset-x-0 bottom-[118px] z-50 flex justify-center px-4"
        >
          <button
            type="button"
            onClick={() => setChatError(false)}
            className="flex min-h-10 items-center rounded-full bg-ink px-4 py-2 text-center text-[15px] font-medium leading-5 text-white shadow-[0_8px_20px_rgba(42,33,27,0.25)]"
          >
            {t("chat.openFailed")}
          </button>
        </div>
      )}

      {/* "Make an offer" bottom sheet */}
      {showOffer && (
        <OfferSheet
          listing={listing}
          onClose={() => setShowOffer(false)}
          onOffer={submitOffer}
        />
      )}
    </>
  );
}
