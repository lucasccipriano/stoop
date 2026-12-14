"use client";

import { useState } from "react";
import Image from "next/image";
import type { Listing } from "@/data/listings";
import { formatPrice } from "@/lib/format";
import { offerPresetCents } from "@/lib/offers";
import { useLanguage } from "@/context/LanguageContext";

/** Digits only, leading zeros stripped — same as the sell flow's
 * amount fields (SellReview.parseAmount). */
function parseAmount(raw: string): number {
  const digits = raw.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  return digits === "" ? 0 : Number(digits);
}

type Option = "ten" | "twenty" | "custom";

/**
 * "Make an offer" bottom sheet (Lucas, 2026-12-11; DS 3.0 sheet
 * pattern applied 2026-12-12): modelled on the Vinted modal he
 * sent — same information (item, price, a 10% off and a 20% off
 * preset, a Custom price, the offer amount, an Offer button).
 * DS 3.0 sheet: top radius 20, grabber instead of an X, options
 * as full-width 52px rows (selected = terracotta/050 fill,
 * unselected = grouped fill), CTA = Button/Filled (50, radius
 * 12, tint). Two Vinted lines are deliberately absent: Stoops
 * has no buyer fee (so no "incl. fee" total) and no daily offer
 * limit (so no "offers left" note). The offer amount is the
 * total the buyer pays.
 */
export default function OfferSheet({
  listing,
  onClose,
  onOffer,
}: {
  listing: Listing;
  onClose: () => void;
  onOffer: (offerCents: number) => void;
}) {
  const { t } = useLanguage();
  const [option, setOption] = useState<Option>("ten");
  // Custom amount in whole euros; starts at the asking price,
  // like the Vinted modal.
  const [customEuros, setCustomEuros] = useState(
    Math.round(listing.priceCents / 100),
  );

  const tenCents = offerPresetCents(listing.priceCents, 10);
  const twentyCents = offerPresetCents(listing.priceCents, 20);
  const offerCents =
    option === "ten"
      ? tenCents
      : option === "twenty"
        ? twentyCents
        : customEuros * 100;
  const canOffer = offerCents > 0;

  const row =
    "flex h-[52px] w-full items-center justify-between rounded-[12px] px-4 text-left transition-colors";
  const rowSelected = "bg-accent-soft";
  const rowIdle = "bg-surface hover:bg-fill";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("offer.title")}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/35"
      onClick={onClose}
    >
      <div
        className="glass-regular w-full max-w-[560px] rounded-t-[28px] px-4 pb-8 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="mx-auto h-[5px] w-9 rounded-full bg-line"
        />
        <h2 className="mt-4 text-title-3 font-semibold text-ink">
          {t("offer.title")}
        </h2>

        {/* Item */}
        <div className="mt-4 flex items-center gap-3">
          {listing.image ? (
            <Image
              src={listing.image}
              alt=""
              width={96}
              height={96}
              className="h-14 w-14 shrink-0 rounded-[12px] object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="h-14 w-14 shrink-0 rounded-[12px] bg-surface"
            />
          )}
          <div className="min-w-0">
            <p className="truncate text-headline font-semibold text-ink">
              {listing.title}
            </p>
            <p className="mt-0.5 text-subheadline text-ink-secondary">
              {t("offer.itemPrice", { price: formatPrice(listing.priceCents) })}
            </p>
          </div>
        </div>

        {/* Offer options */}
        <div className="mt-5 flex flex-col gap-3" role="group" aria-label={t("offer.title")}>
          <button
            type="button"
            onClick={() => setOption("ten")}
            aria-pressed={option === "ten"}
            className={`${row} ${option === "ten" ? rowSelected : rowIdle}`}
          >
            <span
              className={`text-body text-ink ${option === "ten" ? "font-semibold" : ""}`}
            >
              {t("offer.tenOff")}
            </span>
            <span className="text-body font-semibold text-ink">
              {formatPrice(tenCents)}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setOption("twenty")}
            aria-pressed={option === "twenty"}
            className={`${row} ${option === "twenty" ? rowSelected : rowIdle}`}
          >
            <span
              className={`text-body text-ink ${option === "twenty" ? "font-semibold" : ""}`}
            >
              {t("offer.twentyOff")}
            </span>
            <span className="text-body font-semibold text-ink">
              {formatPrice(twentyCents)}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setOption("custom")}
            aria-pressed={option === "custom"}
            className={`${row} ${option === "custom" ? rowSelected : rowIdle}`}
          >
            <span
              className={`text-body text-ink ${option === "custom" ? "font-semibold" : ""}`}
            >
              {t("offer.custom")}
            </span>
            <span className="text-subheadline text-ink-secondary">
              {t("offer.customSub")}
            </span>
          </button>
        </div>

        {/* Offer amount */}
        <div className="mt-5 border-b border-line pb-4">
          {option === "custom" ? (
            <label className="flex items-center gap-1 text-title-1 font-semibold text-ink">
              <span aria-hidden="true">€</span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                aria-label={t("offer.customAmount")}
                value={customEuros === 0 ? "" : String(customEuros)}
                placeholder="0"
                onFocus={(e) => e.target.select()}
                onChange={(e) => setCustomEuros(parseAmount(e.target.value))}
                className="w-full min-w-0 bg-transparent text-title-1 font-semibold text-ink outline-none"
              />
            </label>
          ) : (
            <p className="text-title-1 font-semibold text-ink">
              {formatPrice(offerCents)}
            </p>
          )}
        </div>

        {/* Offer */}
        <button
          type="button"
          disabled={!canOffer}
          onClick={() => onOffer(offerCents)}
          className="bg-ink transition-colors hover:bg-ink/90 mt-5 flex h-[50px] w-full items-center justify-center rounded-full text-body font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t("offer.offerBtn")}
        </button>
      </div>
    </div>
  );
}
