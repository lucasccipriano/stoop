"use client";

import Image from "next/image";
import type { Listing } from "@/data/listings";
import { formatPrice } from "@/lib/format";
import { useLanguage } from "@/context/LanguageContext";
import { TrashIcon, XIcon } from "@/components/icons";

/**
 * Delete confirm sheet (Lucas, 2026-12-11): "Your listings" →
 * ⋮ → Delete. Same sheet pattern as OfferSheet (backdrop,
 * rounded-t 28px sheet, X close): the item, what will happen,
 * and a Delete button in terracotta — the destructive action —
 * next to Cancel. Delete removes the listing from the app and
 * from Supabase; the caller awaits the database first and only
 * then removes the local copy, so a failed delete keeps the
 * listing and shows the error here instead of losing it.
 */
export default function DeleteConfirmSheet({
  listing,
  busy = false,
  error = null,
  onClose,
  onConfirm,
}: {
  listing: Listing;
  busy?: boolean;
  error?: string | null;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const { t } = useLanguage();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("listings.deleteTitle")}
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[560px] rounded-t-[28px] bg-white p-5 pb-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-medium leading-6 text-ink">
            {t("listings.deleteTitle")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("listings.deleteCancel")}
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
              {formatPrice(listing.priceCents)}
            </p>
          </div>
        </div>

        <p className="mt-5 text-[15px] leading-[22px] text-ink">
          {t("listings.deleteBody")}
        </p>

        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-red-800">
            {error}
          </p>
        )}

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="flex h-14 flex-1 items-center justify-center rounded-full border border-line px-6 text-base font-semibold text-ink hover:bg-surface disabled:opacity-40"
          >
            {t("listings.deleteCancel")}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-6 text-base font-semibold text-white hover:bg-accent/90 disabled:opacity-40"
          >
            <TrashIcon className="h-5 w-5" />
            {busy ? t("listings.deleting") : t("listings.deleteConfirm")}
          </button>
        </div>
      </div>
    </div>
  );
}
