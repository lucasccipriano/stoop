"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Listing } from "@/data/listings";
import { analysePhotos } from "@/lib/boxie-analyse";
import { applyPhotoAnalysis } from "@/lib/photo-analysis";
import { suggestPrice } from "@/lib/boxie-price";
import {
  saveUserListing,
  swapListingPhotosToRemote,
  upsertUserListing,
  useMyListings,
} from "@/lib/user-listings";
import {
  loadMyListings,
  saveListingToSupabase,
  updateListingInSupabase,
} from "@/lib/listings-db";
import { resolvePlaceName } from "@/lib/reverse-geocode";
import { newId } from "@/lib/id";
import { useAuth } from "@/context/AuthContext";
import { ArrowLeftIcon } from "@/components/icons";
import { useLanguage } from "@/context/LanguageContext";
import SellChat from "@/components/sell/SellChat";
import SellPhotos from "@/components/sell/SellPhotos";
import SellReview from "@/components/sell/SellReview";
import SellPreview from "@/components/sell/SellPreview";
import {
  blankExampleFields,
  DEFAULT_DRAFT,
  draftFromListing,
  pickupSummary,
  type SellDraft,
} from "@/lib/sell-draft";

/**
 * Sell flow — "Typing to sell" (Figma UI, section 83:8788). Replaces the
 * manual publish form: Boxie chats, asks for photos, analyses them,
 * suggests the listing and reviews it with the seller in 5 steps.
 *
 * Entries (Figma comments, see DECISIONS.md):
 * - ?entry=sell (picker "Sell something", + button) → straight to the
 *   photos step (5a), skipping the chat.
 * - ?say=... (typed in a composer) → chat (3a/4a) then photos (5a).
 * - No params → the chat welcome (2a).
 * - ?edit=<id> (Your listings ⋮ → Edit, Lucas, 2026-12-11) → the
 *   photos step with the listing's fields and photo prefilled, no
 *   chat and no analysis; saving updates the listing instead of
 *   creating one, and the back arrow returns to Your listings.
 *
 * Publishing saves locally first (localStorage, so the listing is
 * live on this device at once) and then syncs to Supabase in the
 * background when the seller is logged in — photos to Storage,
 * the row to public.listings, the minimum price to the
 * seller-only listing_private table. Guests publish locally only.
 */
type Stage = "chat" | "photos" | "analysing" | "review" | "preview";

const CATEGORY_TO_LISTING: Record<string, string> = {
  Sideboards: "Storage",
  Desks: "Desks",
  Beds: "Beds",
  Armchairs: "Armchair",
  Tables: "Tables",
  Chairs: "Chairs",
  Storage: "Storage",
  Lighting: "Lighting",
};

const DEFAULT_PHOTO = "/listings/sage-sideboard.jpg";

function SellFlow() {
  const { t } = useLanguage();
  const { user, profile, loading: authLoading } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const entry = searchParams.get("entry");
  const say = searchParams.get("say");
  // Edit mode (Lucas, 2026-12-11): ?edit=<id> from Your listings.
  const editId = searchParams.get("edit");
  // Back (Lucas, 2026-12-11): the top-left of the photos +
  // analysing steps is a back arrow to the Boxie chat's main
  // screen (/boxie, the 3 options) in every entry — the sell
  // flow is part of the chat, so back always returns to it.
  // Edit mode is the exception: it came from Your listings,
  // so back returns there.

  const [stage, setStage] = useState<Stage>(
    entry === "sell" || editId ? "photos" : "chat",
  );
  const [intent, setIntent] = useState(
    say ?? "I want to sell my green sideboard",
  );
  const [photos, setPhotos] = useState<string[]>([]);
  const [draft, setDraft] = useState<SellDraft>(DEFAULT_DRAFT);
  const [publishedId, setPublishedId] = useState<string | null>(null);
  /** The listing being edited (null while publishing). */
  const [editListing, setEditListing] = useState<Listing | null>(null);
  const myListings = useMyListings();
  const editPrefilledRef = useRef(false);
  const editRemoteTriedRef = useRef(false);

  // Edit prefill (Lucas, 2026-12-11): once the listing is found
  // — this device's copy first, then the Supabase row when it
  // was published elsewhere — the draft and the photo come from
  // it (see draftFromListing). Runs once; the seller's edits
  // after that must never be overwritten by a late load. A
  // listing that is not the seller's (or a bad id) goes back to
  // Your listings instead of opening an empty draft.
  useEffect(() => {
    if (!editId || editPrefilledRef.current || authLoading) return;
    const prefill = (l: Listing) => {
      editPrefilledRef.current = true;
      setEditListing(l);
      setDraft(draftFromListing(l));
      setPhotos(l.photos?.length ? l.photos : l.image ? [l.image] : []);
    };
    const found = myListings.find((l) => l.id === editId);
    if (found) {
      prefill(found);
      return;
    }
    // Guests only have local listings: not found means it is not
    // theirs — back to Your listings.
    if (!user) {
      router.replace("/perfil/anuncios");
      return;
    }
    if (editRemoteTriedRef.current) return;
    editRemoteTriedRef.current = true;
    let cancelled = false;
    loadMyListings(user.id).then((rows) => {
      if (cancelled) return;
      const remote = rows.find((l) => l.id === editId);
      if (remote) prefill(remote);
      else router.replace("/perfil/anuncios");
    });
    return () => {
      cancelled = true;
    };
  }, [editId, myListings, user, authLoading, router]);

  // Real place (Lucas, 2026-12-10): the listing's location comes
  // from the coordinates saved in /localizacao, resolved to a
  // "Neighbourhood, City" name like the home chip — not the
  // hardcoded "Estrela, Lisbon". Until the profile has coordinates
  // (location never granted), the Figma default stays.
  const [placeName, setPlaceName] = useState<string | null>(null);
  useEffect(() => {
    if (profile?.latitude == null || profile?.longitude == null) return;
    let cancelled = false;
    resolvePlaceName(profile.latitude, profile.longitude).then((name) => {
      if (!cancelled) setPlaceName(name);
    });
    return () => {
      cancelled = true;
    };
  }, [profile?.latitude, profile?.longitude]);
  const place = placeName ?? "Estrela, Lisbon";
  const neighbourhood = place.split(",")[0].trim() || "Estrela";

  // Seller identity (Lucas, 2026-12-10): the listing is sold under
  // the account making it — full name for the seller card, @username
  // as its sub-line when the account has one. Guests (no account)
  // publish as "You", as the local listing already did.
  const sellerName =
    profile?.full_name ?? profile?.username ?? user?.email ?? "You";
  const sellerHandle = profile?.username ?? null;
  const sellerSinceYear = profile?.created_at
    ? new Date(profile.created_at).getFullYear().toString()
    : "2026";
  // The photos intro (message typing, then options fading in)
  // plays only the first time the step is entered in this flow;
  // coming back from review shows everything at once.
  const [photosIntroDone, setPhotosIntroDone] = useState(false);
  // The review was entered from the preview's Edit button
  // (Lucas, 2026-12-10): the fields form opens directly, and
  // leaving it returns to the preview. The flag resets on
  // every exit from the review, so the normal flow (photos →
  // analysing → review) always starts at step 1's summary.
  const [reviewFromPreview, setReviewFromPreview] = useState(false);
  // "Fill in the details yourself" (Lucas, 2026-12-10): review
  // step 1 opens on the fields form with blank fields. Set by
  // the manual link in the photos step; reset on every entry
  // to the analysing step.
  const [noAnalysis, setNoAnalysis] = useState(false);
  // No furniture in the photos (Lucas, 2026-12-10): the model
  // read them and found no piece of furniture. SellPhotos shows
  // the "couldn't identify" message above the attach card, and
  // the flag clears as soon as the seller changes the photos.
  const [notFurniture, setNotFurniture] = useState(false);

  // Figma draws no bottom nav on any "Typing to sell" screen (2a–6a,
  // 7a, review, preview). BottomNav hides itself by pathname for this
  // route; only the main's bottom padding (which reserves room for
  // the nav) is zeroed here while mounted, and restored on unmount.
  useEffect(() => {
    const main = document.querySelector("main") as HTMLElement | null;
    const prevMainPadding = main?.style.paddingBottom ?? "";
    if (main) main.style.paddingBottom = "0";
    return () => {
      if (main) main.style.paddingBottom = prevMainPadding;
    };
  }, []);

  // Analysing (7a): Boxie reads the photos through
  // /api/boxie/analyse-photos (Groq on the free MVP, see
  // .env.example), then asks /api/boxie/price-suggestion for a
  // real price from eBay/OLX listings like the item. A failed
  // analysis falls back to the example draft (Lucas, 2026-12-10:
  // keep the draft working), and the price suggestion still
  // runs for it; no suggestion means the price is left at ZERO
  // for the seller to fill in. Publishing never blocks on the
  // model. The ref guard stops React's dev double-effect from
  // analysing the same photos twice.
  const analysedKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (stage !== "analysing") return;
    const key = photos.map((p) => p.slice(-24)).join("|");
    if (analysedKeyRef.current === key) return;
    analysedKeyRef.current = key;
    setNoAnalysis(false);
    if (photos.length === 0) {
      const t = window.setTimeout(() => {
        // No photos: the example draft stays, with the price
        // zeroed for the seller to set (Lucas, 2026-12-10:
        // keep the draft working).
        setDraft((d) => ({ ...d, price: 0, lowest: 0, comps: [] }));
        setStage("review");
      }, 1200);
      return () => window.clearTimeout(t);
    }
    const controller = new AbortController();
    // 10s cap (Lucas, 2026-12-10): if the analysis has not
    // worked within 10 seconds, stop waiting and show the
    // example draft instead of leaving the seller on the
    // analysing screen. Aborting makes analysePhotos resolve
    // with no analysis (and suggestPrice return null), so the
    // handler below runs the draft fallback and the review
    // opens. The timer is cleared once the review opens, and
    // in the effect cleanup. (An earlier version waited 60s
    // for Groq's minute budget to reset and retried; the 10s
    // rule superseded it — a rate limit now just falls back
    // to the draft, like any other failure.)
    const giveUpTimer = window.setTimeout(() => {
      controller.abort();
    }, 10_000);
    // TEMPORARY (Lucas, 2026-12-10): the manual fill-in stays
    // OFF — a failed analysis falls back to the example draft,
    // as before the 03:09 change. The database test it was
    // disabled for passed at 03:30, but Lucas asked at 05:03
    // to keep the draft working. Re-enabling is a small change:
    // on failure, blank example fields with blankExampleFields,
    // skip the price suggestion, and pass noAnalysis to
    // SellReview.
    void analysePhotos(photos, intent, controller.signal, user?.id ?? null).then(
      async ({ analysis, notFurniture: noFurniture }) => {
        if (noFurniture) {
          // No furniture in the photos (Lucas, 2026-12-10):
          // say so and send the seller back to the photos step
          // to attach another photo — never the example draft,
          // which would describe a sideboard they do not have.
          // No price suggestion: there is no item to price.
          window.clearTimeout(giveUpTimer);
          analysedKeyRef.current = null;
          setNotFurniture(true);
          setStage("photos");
          return;
        }
        if (analysis) setDraft((d) => applyPhotoAnalysis(d, analysis));
        // Price suggestion only from a real analysis (Lucas,
        // 2026-12-11): without one the suggestion was priced
        // on the example draft's category ("Sideboards"), so
        // every failed analysis suggested the same €75
        // sideboard median. No analysis → no suggestion; the
        // seller sets the price by hand (step-3 Continue stays
        // disabled until the price is above €0).
        const suggestion = analysis
          ? await suggestPrice(
              analysis.category,
              analysis.title,
              controller.signal,
            )
          : null;
        // Live suggestion, or zero when there is none.
        setDraft((d) => ({
          ...d,
          price: suggestion ? suggestion.suggested : 0,
          lowest: suggestion ? suggestion.lowest : 0,
          comps: suggestion ? suggestion.comps.map((c) => c.price) : [],
        }));
        setStage("review");
        window.clearTimeout(giveUpTimer);
      },
    );
    return () => {
      window.clearTimeout(giveUpTimer);
      controller.abort();
    };
  }, [stage, photos, intent, user?.id]);

  function publish() {
    // Edit mode (Lucas, 2026-12-11): the preview's button saves
    // the changes to the same listing instead of publishing a
    // new one.
    if (editListing) {
      saveEdit();
      return;
    }
    // One id for both copies, so the catalogue merge dedupes them.
    const listing: Listing = {
      id: newId(),
      title: draft.title,
      priceCents: draft.price * 100,
      minPriceCents: draft.lowest * 100,
      category: CATEGORY_TO_LISTING[draft.category] ?? "Storage",
      condition: draft.condition,
      location: place,
      neighbourhood,
      // Pickup coordinates for the map (Leaflet + CARTO): the
      // seller's saved coordinates, so buyers see the pickup
      // area. Absent while the location was never granted.
      latitude: profile?.latitude ?? undefined,
      longitude: profile?.longitude ?? undefined,
      distanceM: 0,
      status: "Available",
      seller: sellerName,
      // The seller's account id (Lucas, 2026-12-11): the detail
      // footer needs it to open a chat with this listing's
      // seller — without it the "Ask seller" / "Make an offer"
      // buttons are disabled and your own listing is not
      // recognised as yours.
      sellerId: user?.id ?? undefined,
      sellerSince: sellerSinceYear,
      createdAt: new Date().toISOString().slice(0, 10),
      description: draft.description,
      image: photos[0] ?? DEFAULT_PHOTO,
      photos,
      imageAlt: draft.title,
      tile: "#BFE0D6",
      // Blank fields stay blank: a listing filled in by hand
      // (analysis failed) must not publish "0 × 0 × 0 cm",
      // an empty brand or a 0 kg weight.
      brand: draft.brand || undefined,
      material: draft.material || undefined,
      weightKg: draft.weightKg > 0 ? draft.weightKg : undefined,
      dimensions:
        draft.heightCm > 0 && draft.widthCm > 0 && draft.depthCm > 0
          ? `${draft.heightCm} × ${draft.widthCm} × ${draft.depthCm} cm`
          : undefined,
      pickup: pickupSummary(draft),
      // Kept on the listing so editing can reopen the fields
      // exactly as the seller left them (Lucas, 2026-12-11).
      handleOffers: draft.handleOffers,
      stable: draft.stable,
      smokeFree: draft.smokeFree,
      petFree: draft.petFree,
      pickupDays: draft.days,
      pickupSlots: draft.slots,
      pickupUrgency: draft.urgency,
    };
    saveUserListing(listing, user?.id ?? null);
    setPublishedId(listing.id);
    // Supabase sync, best-effort in the background: the listing is
    // already live locally, so publishing never blocks on the
    // network, and guests (no account to attach it to) stay local.
    if (!user) {
      console.log("[listings] guest publish — local only, log in to sync");
    } else {
      void saveListingToSupabase({
        userId: user.id,
        listingId: listing.id,
        draft,
        photos,
        location: place,
        neighbourhood,
        latitude: profile?.latitude ?? null,
        longitude: profile?.longitude ?? null,
        sellerName,
        sellerSince: sellerSinceYear,
      }).then((urls) => {
        // Photos are hosted now — the local copy drops its
        // data URLs for the URLs (localStorage quota,
        // Lucas, 2026-12-12).
        if (urls) swapListingPhotosToRemote(user.id, listing.id, urls);
      });
    }
  }

  /**
   * Save an edit (Lucas, 2026-12-11): the same listing, same id —
   * status, seller, created date and tile never change, and the
   * photo is the first of the current set. The pickup summary
   * keeps the original when the seller picked nothing new
   * (listings published before the structured pickup fields
   * existed have nothing to prefill). The place only changes
   * when the profile has coordinates now; otherwise the
   * listing's place stays. Locally it upserts (a listing that
   * only exists in Supabase gets a local copy); remotely it
   * updates the row, never the status.
   */
  function saveEdit() {
    if (!editListing) return;
    const editPlace = placeName ?? editListing.location;
    const editNeighbourhood = placeName
      ? neighbourhood
      : editListing.neighbourhood;
    const editLat = profile?.latitude ?? editListing.latitude ?? null;
    const editLng = profile?.longitude ?? editListing.longitude ?? null;
    const updated: Listing = {
      ...editListing,
      title: draft.title,
      priceCents: draft.price * 100,
      minPriceCents: draft.lowest * 100,
      category: CATEGORY_TO_LISTING[draft.category] ?? "Storage",
      condition: draft.condition,
      location: editPlace,
      neighbourhood: editNeighbourhood,
      latitude: editLat ?? undefined,
      longitude: editLng ?? undefined,
      description: draft.description,
      image: photos[0] ?? editListing.image,
      photos,
      imageAlt: draft.title,
      brand: draft.brand || undefined,
      material: draft.material || undefined,
      weightKg: draft.weightKg > 0 ? draft.weightKg : undefined,
      dimensions:
        draft.heightCm > 0 && draft.widthCm > 0 && draft.depthCm > 0
          ? `${draft.heightCm} × ${draft.widthCm} × ${draft.depthCm} cm`
          : undefined,
      pickup: pickupSummary(draft) || editListing.pickup,
      handleOffers: draft.handleOffers,
      stable: draft.stable,
      smokeFree: draft.smokeFree,
      petFree: draft.petFree,
      pickupDays: draft.days,
      pickupSlots: draft.slots,
      pickupUrgency: draft.urgency,
    };
    upsertUserListing(updated, user?.id ?? null);
    setPublishedId(updated.id);
    if (!user) {
      console.log("[listings] guest edit — local only, log in to sync");
    } else {
      void updateListingInSupabase({
        userId: user.id,
        listingId: updated.id,
        draft,
        photos,
        location: editPlace,
        neighbourhood: editNeighbourhood,
        latitude: editLat,
        longitude: editLng,
        sellerName,
        sellerSince: sellerSinceYear,
      }).then((urls) => {
        if (urls) swapListingPhotosToRemote(user.id, updated.id, urls);
      });
    }
  }

  const heroPhoto = photos[0] ?? DEFAULT_PHOTO;

  return (
    <>
      {stage === "chat" && (
        <SellChat
          initialSay={say}
          draft={draft}
          onDraftPatch={(patch) =>
            setDraft((d) => ({ ...d, ...patch }))
          }
          onIntent={(text) => {
            setIntent(text);
            setStage("photos");
          }}
        />
      )}

      {stage === "photos" && (
        <SellPhotos
          intent={intent}
          photos={photos}
          onPhotosChange={(next) => {
            // The "couldn't identify" notice is about the
            // previous photo set: changing the photos clears it.
            setNotFurniture(false);
            setPhotos(next);
          }}
          notFurniture={notFurniture}
          onBack={() =>
            router.push(editId ? "/perfil/anuncios" : "/boxie")
          }
          // Edit mode skips the analysis: the fields are already
          // filled, the seller only changes photos or fields.
          onContinue={() => setStage(editId ? "review" : "analysing")}
          isEdit={!!editId}
          // "Fill in the details yourself" (Lucas, 2026-12-10):
          // straight to the fields form with blank fields — no
          // analysing beat, there is nothing to analyse.
          onFillManually={() => {
            setDraft((d) => ({
              ...blankExampleFields(d),
              price: 0,
              lowest: 0,
              comps: [],
            }));
            setNoAnalysis(true);
            setStage("review");
          }}
          showHistory={!editId && entry !== "sell"}
          animateIntro={!photosIntroDone}
          onIntroDone={() => setPhotosIntroDone(true)}
        />
      )}

      {stage === "analysing" && (
        <div className="fade-in relative mx-auto flex min-h-[100dvh] w-full max-w-[560px] flex-col px-4">
          {/* Top bar — sticky, so it stays on screen while the
              seller scrolls (Lucas, 2026-12-10). The top-left is
              a back arrow to the Boxie chat's main screen. */}
          <div className="glass-regular glass-bar sticky top-0 z-30 -mx-4 flex items-center gap-2 px-4 py-1.5">
            <button
              type="button"
              onClick={() => router.push("/boxie")}
              aria-label={t("common.back")}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink hover:bg-line-subtle"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </button>
            <p className="flex-1 text-center text-headline font-semibold text-ink">
              {t("sell.title")}
            </p>
            <span className="w-11 shrink-0" aria-hidden="true" />
          </div>

          {/* Boxie orbit (7a 86:12372): glow 240 + dashed ring 270 +
              circular photo 134 + 8 furniture illustrations 46px. */}
          <div
            className="relative mx-auto mt-24 h-[310px] w-[330px] max-w-full shrink-0"
            aria-live="polite"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/figma/orbit/glow.svg"
              alt=""
              aria-hidden="true"
              className="absolute left-[45px] top-[35px] h-[240px] w-[240px]"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/figma/orbit/orbit.png"
              alt=""
              aria-hidden="true"
              className="absolute left-[30px] top-5 h-[270px] w-[270px]"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroPhoto}
              alt={draft.title}
              className="absolute left-[98px] top-[88px] h-[134px] w-[134px] rounded-full object-cover"
            />
            {/* Orbiting furniture (7a): the 8 illustrations circle the
                photo like planets — the ring rotates slowly (48s) and
                each item counter-rotates so it stays upright. Coords
                are relative to the 270px ring box (left 30, top 20). */}
            <div
              className="orbit-ring absolute left-[30px] top-5 h-[270px] w-[270px]"
              aria-hidden="true"
            >
              {(
                [
                  ["chair", 112, -23],
                  ["shell-chair", 207.46, 16.54],
                  ["armchair", 247, 112],
                  ["lamp", 207.46, 207.46],
                  ["tulip-chair", 112, 247],
                  ["chaise", 16.54, 207.46],
                  ["desk", -23, 112],
                  ["bed", 16.54, 16.54],
                ] as const
              ).map(([name, left, top]) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={name}
                  src={`/figma/orbit/${name}.svg`}
                  alt=""
                  aria-hidden="true"
                  className="orbit-item absolute h-[46px] w-[46px]"
                  style={{ left: `${left}px`, top: `${top}px` }}
                />
              ))}
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center gap-2 px-6 text-center">
            <h1 className="text-title-1 font-semibold text-ink">
              {t("sell.analyzing")}
            </h1>
            <p className="text-sm leading-5 text-ink-secondary">
              {t("sell.analyzingSub")}
            </p>
          </div>
        </div>
      )}

      {stage === "review" && (
        <SellReview
          draft={draft}
          onDraftChange={setDraft}
          photo={heroPhoto}
          location={place}
          onBackToPhotos={() => {
            setReviewFromPreview(false);
            // Let the same photos be analysed again (Lucas,
            // 2026-12-10): without this, the analysed-key guard
            // would skip the retry and the flow would sit on
            // the analysing screen forever, with no draft.
            analysedKeyRef.current = null;
            setStage("photos");
          }}
          onDone={() => {
            setReviewFromPreview(false);
            setStage("preview");
          }}
          fromPreview={reviewFromPreview}
          noAnalysis={noAnalysis}
          isEdit={!!editListing}
        />
      )}

      {stage === "preview" && (
        <SellPreview
          draft={draft}
          photo={heroPhoto}
          photos={photos}
          publishedId={publishedId}
          location={place}
          latitude={profile?.latitude ?? null}
          longitude={profile?.longitude ?? null}
          sellerName={sellerName}
          sellerHandle={sellerHandle}
          sellerSinceYear={sellerSinceYear}
          onEdit={() => setStage("review")}
          onEditFields={() => {
            setReviewFromPreview(true);
            setStage("review");
          }}
          onPublish={publish}
          isEdit={!!editListing}
        />
      )}
    </>
  );
}

export default function PublicarPage() {
  const { t } = useLanguage();
  return (
    <Suspense fallback={<p className="py-16 text-center">{t("sell.loading")}</p>}>
      <SellFlow />
    </Suspense>
  );
}
