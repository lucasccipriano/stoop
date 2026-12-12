"use client";

import { useState } from "react";
import Image from "next/image";
import type { Listing } from "@/data/listings";
import { formatPrice } from "@/lib/format";
import { offerPresetCents } from "@/lib/offers";
import { useLanguage } from "@/context/LanguageContext";
import { XIcon } from "@/components/icons";

/** Digits only, leading zeros stripped — same as the sell flow's
 * amount fields (SellReview.parseAmount). */
function parseAmount(raw: string): number {
  const digits = raw.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  return digits === "" ? 0 : Number(digits);
}

type Option = "ten" | "twenty" | "custom";

/**
 * "Make an offer" bottom sheet (Lucas, 2026-12-11): modelled on
 * the Vinted modal he sent — same information (item, price, a
 * 10% off and a 20% off preset, a Custom price, the offer
 * amount, an Offer button) — but in Stoops' design: the
 * SellReview Edit-price sheet pattern (backdrop, rounded-t
 * 28px sheet, X close), terracotta for the selected option.
 * Two Vinted lines are deliberately absent: Stoops has no
 * buyer fee (so no "incl. fee" total) and no daily offer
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

  const card =
    "flex flex-col items-start gap-1 rounded-2xl border-2 px-4 py-3 text-left";
  const cardSelected = "border-accent bg-white";
  const cardIdle = "border-line bg-white hover:border-line-focus";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("offer.title")}
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[560px] rounded-t-[28px] bg-white p-5 pb-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-medium leading-6 text-ink">
            {t("offer.title")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("offer.close")}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink hover:bg-line-subtle"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Item */}
        <div className="mt-5 flex items-center gap-3">
          {listing.image ? (
            <Image
              src={listing.image}
              alt=""
              width={96}
              height={96}
              className="h-14 w-14 shrink-0 rounded-2xl object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="h-14 w-14 shrink-0 rounded-2xl bg-surface"
            />
          )}
          <div className="min-w-0">
            <p className="truncate text-base font-medium leading-6 text-ink">
              {listing.title}
            </p>
            <p className="mt-0.5 text-sm leading-5 text-ink-secondary">
              {t("offer.itemPrice", { price: formatPrice(listing.priceCents) })}
            </p>
          </div>
        </div>

        {/* Offer options */}
        <div className="mt-5 grid grid-cols-3 gap-3" role="group" aria-label={t("offer.title")}>
          <button
            type="button"
            onClick={() => setOption("ten")}
            aria-pressed={option === "ten"}
            className={`${card} ${option === "ten" ? cardSelected : cardIdle}`}
          >
            <span className="text-lg font-semibold leading-6 text-ink">
              {formatPrice(tenCents)}
            </span>
            <span className="text-sm leading-5 text-ink-secondary">
              {t("offer.tenOff")}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setOption("twenty")}
            aria-pressed={option === "twenty"}
            className={`${card} ${option === "twenty" ? cardSelected : cardIdle}`}
          >
            <span className="text-lg font-semibold leading-6 text-ink">
              {formatPrice(twentyCents)}
            </span>
            <span className="text-sm leading-5 text-ink-secondary">
              {t("offer.twentyOff")}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setOption("custom")}
            aria-pressed={option === "custom"}
            className={`${card} ${option === "custom" ? cardSelected : cardIdle}`}
          >
            <span className="text-lg font-semibold leading-6 text-ink">
              {t("offer.custom")}
            </span>
            <span className="text-sm leading-5 text-ink-secondary">
              {t("offer.customSub")}
            </span>
          </button>
        </div>

        {/* Offer amount */}
        <div className="mt-5 border-b border-line pb-4">
          {option === "custom" ? (
            <label className="flex items-center gap-1 text-2xl font-medium leading-8 text-ink">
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
                className="w-full min-w-0 bg-transparent text-2xl font-medium leading-8 text-ink outline-none"
              />
            </label>
          ) : (
            <p className="text-2xl font-medium leading-8 text-ink">
              {formatPrice(offerCents)}
            </p>
          )}
        </div>

        {/* Offer */}
        <button
          type="button"
          disabled={!canOffer}
          onClick={() => onOffer(offerCents)}
          className="mt-5 flex h-14 w-full items-center justify-center rounded-full bg-ink text-base font-semibold text-white hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {t("offer.offerBtn")}
        </button>
      </div>
    </div>
  );
}
