"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowLeftIcon, BoxieMark } from "@/components/icons";
import TypingMessage from "@/components/chat/TypingMessage";
import { useLanguage } from "@/context/LanguageContext";
import { formatPrice } from "@/lib/format";
import { categoryLabel, conditionLabel, weekdayShort } from "@/lib/i18n";
import {
  pickupDaysForUrgency,
  pickupSummary,
  type SellDraft,
} from "@/lib/sell-draft";

// Leaflet needs the browser: the map loads client-only.
const PickupMap = dynamic(() => import("@/components/PickupMap"), {
  ssr: false,
});

/**
 * Preview (16a 121:1835) and published celebration (16a variante 93:9556).
 *
 * Corrections applied (see DECISIONS.md): the description is the
 * sideboard's ("Hand-painted, solid and roomy…"), and the dimensions
 * are 85 × 120 × 45 cm — not the "Office desk 120x80 cm" text and the
 * 160 × 45 × 80 cm dimensions the Figma preview showed by mistake.
 * 1:1 pass 2026-12-10: the hero pager (pale-green pill, olive
 * dots, 56×20 at top 423) was missing and is added; the footer
 * buttons are full width (flex-1 each) with 16px side padding,
 * not the Figma 172px/170px fixed widths (Lucas, 2026-12-11) —
 * the price row's spacing is 12px (gap-3), like the title-to
 * price gap and the block's bottom padding.
 * flex-1; the "It's live" state has no subtitle under the title
 * (the 2026-12-09 audit invented "Buyers nearby can see it." —
 * the `preview.liveSub` key stays, unused).
 *
 * Parallax hero (Lucas, 2026-12-10): the photo stays fixed behind
 * while the bottom sheet rises over it — the photo keeps its size
 * (no shrink), same as the listing detail since 2026-12-10. The
 * location row shows the seller's real place (from the saved
 * coordinates) and the seller card shows the account making the
 * listing — the Figma preview's "João P." and "Estrela, Lisbon"
 * were the detail screen's demo content, not the seller in this
 * flow.
 *
 * Preview fixes (Lucas, 2026-12-11): the hero is a carousel —
 * the seller can swipe between all the photos, with the pager
 * dots following the photo in view (and tappable); the "Nothing
 * is public yet" chip is fixed above the footer and on top of
 * the sheet (z-40, like the footer); "Open to offers" only
 * shows when "Let Boxie handle offers" is on in step 3.
 */

/** Heroicons lock-closed (16px, "Nothing is public yet" chip). */
function LockIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v4.5m-.75 0h10.5a2.25 2.25 0 012.25 2.25v6a2.25 2.25 0 01-2.25 2.25H6.75a2.25 2.25 0 01-2.25-2.25v-6a2.25 2.25 0 012.25-2.25z" />
    </svg>
  );
}

export default function SellPreview({
  draft,
  photo,
  photos,
  publishedId,
  location,
  latitude,
  longitude,
  sellerName,
  sellerHandle,
  sellerSinceYear,
  onEdit,
  onEditFields,
  onPublish,
  isEdit = false,
}: {
  draft: SellDraft;
  /** First photo (also the "It's live" card photo). */
  photo: string;
  /** All the photos, for the hero carousel. */
  photos: string[];
  /** Set after publishing: switches this screen to the "It's live" state. */
  publishedId: string | null;
  /** The seller's real place ("Neighbourhood, City"), from the
      saved coordinates — "Estrela, Lisbon" while there is none. */
  location: string;
  /** The seller's saved coordinates for the pickup map; null
      while the location was never granted (no map then). */
  latitude: number | null;
  longitude: number | null;
  /** The account making the listing (full name, username or email). */
  sellerName: string;
  /** @username when the account has one, for the seller card. */
  sellerHandle: string | null;
  /** The account's join year, for the seller card. */
  sellerSinceYear: string;
  /** Back to the review steps (top-bar arrow). */
  onEdit: () => void;
  /** Footer Edit button: straight to the fields form (step 1,
      form open), and leaving the form returns to the preview. */
  onEditFields: () => void;
  /** "Upload item": publish the listing. */
  onPublish: () => void;
  /**
   * Editing a published listing (Lucas, 2026-12-11): the footer
   * button reads "Save changes", the done state reads "Changes
   * saved", and the "Nothing is public yet" chip is hidden —
   * the listing is already public.
   */
  isEdit?: boolean;
}) {
  const { t, lang } = useLanguage();
  // Parallax hero for the preview state (the "It's live" state has
  // no hero): the photo stays fixed behind while the sheet rises
  // over it (sticky hero + sheet overlap, pure CSS) and keeps its
  // size — no shrink (Lucas, 2026-12-10). The hook must run before
  // the early return below.
  const [liveReady, setLiveReady] = useState(false);
  // Hero carousel (Lucas, 2026-12-11): the seller swipes between
  // all the photos; the pager dots follow the photo in view.
  const heroRef = useRef<HTMLDivElement>(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const heroPhotos = photos.length > 0 ? photos : [photo];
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
  const liveDays = pickupDaysForUrgency(draft.urgency).filter((d) =>
    draft.days.includes(d.key),
  );
  const livePickupDays = [
    ...new Set(liveDays.map((d) => weekdayShort(d.weekday, lang))),
  ].join(" & ");
  const liveGoneBy =
    liveDays.length > 0
      ? `${weekdayShort(liveDays[liveDays.length - 1].weekday, lang)} ${
          liveDays[liveDays.length - 1].label.split(" ")[1]
        }`
      : "";

  if (publishedId) {
    return (
      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-[560px] flex-col px-4">
        {/* Top bar — sticky, so it stays on screen while the
            seller scrolls (Lucas, 2026-12-10). */}
        <div className="sticky top-0 z-30 -mx-4 flex items-center gap-2 bg-page px-4 py-1.5">
          <span className="w-11 shrink-0" aria-hidden="true" />
          <p className="flex-1 text-center text-[15px] font-semibold leading-5 text-ink">
            {t("preview.live")}
          </p>
          <span className="w-11 shrink-0" aria-hidden="true" />
        </div>

        {/* Celebration (16a variante): 340×320 stage with 6 confetti,
            4 furniture illustrations and the Live card, rotated +4°. */}
        <div className="fade-in relative mx-auto mt-7 h-[320px] w-[340px] max-w-full shrink-0">
          {(
            [
              ["confetti-1", 50, 20, 8],
              ["confetti-2", 255, 20, 6],
              ["confetti-3", 20, 170, 7],
              ["confetti-4", 300, 160, 8],
              ["confetti-5", 260, 300, 6],
              ["confetti-6", 90, 305, 7],
            ] as const
          ).map(([name, left, top, size]) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={name}
              src={`/figma/live/${name}.svg`}
              alt=""
              aria-hidden="true"
              className="absolute"
              style={{ left: `${left}px`, top: `${top}px`, width: `${size}px`, height: `${size}px` }}
            />
          ))}
          {(
            [
              // name, left, top, size, float delay (s), float duration (s)
              ["lamp", 18, 33.88, 49.7, 0, 6],
              ["armchair", 258.39, 40, 58.19, 1.5, 7],
              ["shell-chair", 5.82, 250, 43.96, 3, 5.5],
              ["tulip-chair", 280, 252.01, 53.29, 4.5, 6.5],
            ] as const
          ).map(([name, left, top, size, delay, duration]) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={name}
              src={`/figma/live/${name}.svg`}
              alt=""
              aria-hidden="true"
              className="float-soft absolute"
              style={{
                left: `${left}px`,
                top: `${top}px`,
                width: `${size}px`,
                height: `${size}px`,
                animationDelay: `${delay}s`,
                animationDuration: `${duration}s`,
              }}
            />
          ))}
          <div className="absolute left-[44.1px] top-10 flex h-[242.79px] w-[235.37px] items-center justify-center">
            <div className="rotate-4">
              <div className="flex w-[220px] flex-col gap-2 rounded-[28px] bg-tile-blush px-2 pb-3 pt-2 shadow-[0_16px_20px_rgba(42,33,27,0.16)]">
                <div className="relative h-[180px] w-full overflow-hidden rounded-2xl">
                  <Image
                    src={photo}
                    alt={draft.title}
                    width={600}
                    height={490}
                    unoptimized={photo.startsWith("data:")}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between px-1">
                  <p className="text-[13px] font-medium leading-[18px] text-ink">
                    {draft.title.split(",")[0]}
                  </p>
                  <p className="text-[15px] font-semibold leading-5 text-ink">
                    {formatPrice(draft.price * 100)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Intro: LIVE tag + 28px title and subtitle. */}
        <div className="fade-in mt-5 flex flex-col items-center gap-4 px-5 text-center">
          <span className="flex h-7 items-center gap-1.5 rounded-full bg-tag-ai px-3 text-[13px] leading-[18px] text-ink">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/figma/live/sparkle.svg"
              alt=""
              aria-hidden="true"
              className="h-3 w-3"
            />
            {t("preview.liveTag")}
          </span>
          <div className="flex flex-col gap-2.5">
            <h1 className="text-[28px] font-medium leading-8 tracking-[-0.7px] text-ink">
              {isEdit ? t("preview.savedTitle") : t("preview.liveTitle")}
            </h1>
          </div>
        </div>

        {/* Boxie update: message + mint/butter tags. */}
        <div className="mx-auto mt-4 flex w-[calc(100%-32px)] max-w-[358px] flex-col gap-3 rounded-[20px] bg-surface p-4">
          <div className="flex items-start gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center">
              <BoxieMark size={15} />
            </span>
            <TypingMessage
              text={isEdit ? t("preview.savedMsg") : t("preview.liveMsg")}
              className="text-base font-medium leading-[22px] text-ink"
              onDone={() => setLiveReady(true)}
            />
          </div>
          {liveDays.length > 0 && liveReady && (
            <div className="fade-in flex flex-wrap gap-1.5">
              <span className="flex h-7 items-center rounded-full bg-tile-mint px-3 text-[13px] leading-[18px] text-ink">
                {t("preview.pickup", { days: livePickupDays })}
              </span>
              <span className="flex h-7 items-center rounded-full bg-tile-butter px-3 text-[13px] leading-[18px] text-ink">
                {t("preview.goneBy", { date: liveGoneBy })}
              </span>
            </div>
          )}
        </div>

        {liveReady && (
          <div className="fade-in mt-auto flex gap-2 pb-7 pt-6">
            <Link
              href={`/anuncio/${publishedId}`}
              className="flex h-14 flex-1 items-center justify-center rounded-full border border-line px-6 text-base font-semibold text-ink hover:bg-surface"
            >
              {t("preview.viewPost")}
            </Link>
            <Link
              href="/"
              className="flex h-14 flex-1 items-center justify-center rounded-full bg-ink px-6 text-base font-semibold text-white hover:bg-ink/90"
            >
              {t("preview.backHome")}
            </Link>
          </div>
        )}
      </div>
    );
  }

  const detailRows: [string, string][] = [
    [
      t("preview.cat"),
      draft.category === "Sideboards"
        ? `${categoryLabel("Storage", lang)} › ${categoryLabel(draft.category, lang)}`
        : categoryLabel(draft.category, lang),
    ],
    [
      t("preview.cond"),
      draft.condition === "Good"
        ? t("preview.goodChip")
        : conditionLabel(draft.condition, lang),
    ],
    // Brand only when it is identifiable (Lucas, 2026-12-11):
    // an empty brand showed a bare "Brand" row in the preview.
    ...(draft.brand?.trim()
      ? [[t("preview.brand"), draft.brand] as [string, string]]
      : []),
    [t("preview.weight"), `${draft.weightKg} kg`],
    [
      t("preview.dims"),
      `${draft.heightCm} × ${draft.widthCm} × ${draft.depthCm} cm`,
    ],
    [t("preview.pickupLabel"), pickupSummary(draft, lang)],
    [t("preview.location"), location],
  ];

  return (
    <div className="mx-auto w-full max-w-[560px] pb-36">
      <div className="sticky top-0 z-0">
        {/* Hero carousel: every photo, one per swipe, snap-aligned.
            The pager below follows the photo in view. */}
        <div
          ref={heroRef}
          onScroll={onHeroScroll}
          className="flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {heroPhotos.map((p, i) => (
            <Image
              key={`${i}-${p.slice(-24)}`}
              src={p}
              alt={draft.title}
              width={1200}
              height={900}
              unoptimized={p.startsWith("data:")}
              className="aspect-[390/522] w-full shrink-0 snap-center object-cover"
            />
          ))}
        </div>
        {/* Carousel pager — same as the detail hero (Figma
            Hero 121:1836: 56×20 pale-green pill at top 423,
            olive dots). The dots are tappable and follow the
            photo in view. */}
        <div
          className="absolute bottom-[79px] left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#EFF4DA] px-1.5 py-1.5"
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
        {/* Top bar: solid white in Figma (no gradient scrim). */}
        <div className="absolute inset-x-0 top-0 bg-white">
          <div className="flex items-center gap-2 px-3 py-1.5">
            <button
              type="button"
              onClick={onEdit}
              aria-label={t("preview.backReview")}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink hover:bg-line-subtle"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </button>
            <div className="flex-1 text-center">
              <p className="text-[15px] font-semibold leading-5 text-ink">
                {t("preview.title")}
              </p>
              <p className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
                {t("preview.titleSub")}
              </p>
            </div>
            <span className="w-11 shrink-0" aria-hidden="true" />
          </div>
        </div>
      </div>

      <section
        aria-label="Listing preview"
        className="fade-in relative z-10 -mt-[67px] flex flex-col gap-3 rounded-t-[28px] bg-white px-5 py-6"
      >
        <div className="flex flex-col gap-3 border-b border-line pb-3">
          <h1 className="text-2xl font-medium leading-[30px] tracking-[-0.48px] text-ink">
            {draft.title}
          </h1>
          <p className="flex items-baseline gap-3">
            <span className="text-2xl font-medium leading-[30px] text-ink">
              {formatPrice(draft.price * 100)}
            </span>
            {/* "Open to offers" only when the seller let Boxie
                handle offers in step 3 (Lucas, 2026-12-11) —
                without the toggle there is no minimum to offer
                against, so the line must not promise one. */}
            {draft.handleOffers && (
              <span className="text-[13px] leading-[18px] text-ink-secondary">
                {t("preview.openOffers")}
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-col gap-1.5 border-b border-line pb-3">
          <p className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
            {t("preview.seller")}
          </p>
          <p className="text-sm leading-5 text-ink">{draft.description}</p>
        </div>

        <div className="flex flex-col gap-1.5 pb-1">
          <p className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
            {t("preview.details")}
          </p>
          <dl>
            {detailRows.map(([label, value]) => (
              <div key={label} className="flex gap-3 py-1">
                <dt className="w-[100px] shrink-0 text-sm leading-5 text-ink-secondary">
                  {label}
                </dt>
                <dd className="flex-1 text-sm leading-5 text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Pickup map: same area circle buyers will see on the
            detail page. Hidden while the location was never
            granted (no coordinates yet). */}
        {latitude != null && longitude != null && (
          <div className="flex flex-col gap-1.5 pb-1">
            <p className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
              {t("detail.pickupMap")}
            </p>
            <div className="relative z-0">
              <PickupMap latitude={latitude} longitude={longitude} />
            </div>
            <p className="text-sm leading-5 text-ink-secondary">
              {t("detail.pickupMapArea", { place: location })}
            </p>
          </div>
        )}

        {/* Seller card: the account making the listing. Last
            block: top border only, no bottom border (Lucas,
            2026-12-11 — same as the detail). */}
        <div className="flex flex-col gap-1.5 border-t border-line pt-3">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-tile-blush text-2xl font-medium leading-[30px] tracking-[-0.48px] text-ink">
              {sellerName.trim().charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-medium leading-[22px] text-ink">
                {sellerName}
              </span>
              <span className="block text-sm leading-5 text-ink-secondary">
                {sellerHandle
                  ? `@${sellerHandle}`
                  : t("preview.sellerSince", { year: sellerSinceYear })}
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* Floating "nothing is public yet" chip (16a): fixed above
          the footer and on top of the sheet — it needs the
          footer's z-40, or the sheet (z-10) scrolls over it
          (Lucas, 2026-12-11). 16px above the 89px footer, as
          drawn (chip 1030–1066, footer from 1082). Hidden while
          editing — the listing is already public. */}
      {!isEdit && (
        <p className="fade-in fixed bottom-[105px] left-1/2 z-40 flex h-9 w-[calc(100%-32px)] max-w-[358px] -translate-x-1/2 items-center justify-center gap-1.5 rounded-full bg-surface px-3 text-[13px] leading-[18px] text-ink">
          <LockIcon className="h-4 w-4 shrink-0" />
          {t("preview.notPublic")}
        </p>
      )}

      <div className="fade-in fixed inset-x-0 bottom-0 z-40 border-t border-line-focus bg-white shadow-[0_-6px_24px_rgba(42,33,27,0.06)]">
        <div className="mx-auto flex max-w-[560px] gap-3 px-4 pb-6 pt-[9px]">
          <button
            type="button"
            onClick={onEditFields}
            className="flex h-14 flex-1 items-center justify-center rounded-full border border-line px-6 text-base font-semibold text-ink hover:bg-surface"
          >
            {t("preview.edit")}
          </button>
          <button
            type="button"
            onClick={onPublish}
            className="flex h-14 flex-1 items-center justify-center rounded-full bg-ink px-6 text-base font-semibold text-white hover:bg-ink/90"
          >
            {isEdit ? t("preview.saveChanges") : t("preview.upload")}
          </button>
        </div>
      </div>
    </div>
  );
}
