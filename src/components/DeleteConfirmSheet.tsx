"use client";

import Image from "next/image";
import type { Listing } from "@/data/listings";
import { formatPrice } from "@/lib/format";
import { useLanguage } from "@/context/LanguageContext";
import { TrashIcon } from "@/components/icons";

/**
 * Delete confirm sheet (Lucas, 2026-12-11; DS 3.0 pattern
 * applied 2026-12-12): "Your listings" → ⋮ → Delete. DS 3.0
 * sheet (top radius 20, grabber, no X) with the item, what
 * will happen, and the DS button pair: Cancel = Button/Gray,
 * Delete = Button/Destructive (system red, not terracotta).
 * Delete removes the listing from the app and from Supabase;
 * the caller awaits the database first and only then removes
 * the local copy, so a failed delete keeps the listing and
 * shows the error here instead of losing it.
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
          {t("listings.deleteTitle")}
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
              {formatPrice(listing.priceCents)}
            </p>
          </div>
        </div>

        <p className="mt-5 text-subheadline text-ink">
          {t("listings.deleteBody")}
        </p>

        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-destructive">
            {error}
          </p>
        )}

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="glass-regular flex h-[50px] flex-1 items-center justify-center rounded-full px-5 text-body font-semibold text-ink disabled:opacity-40"
          >
            {t("listings.deleteCancel")}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="flex h-[50px] flex-1 items-center justify-center gap-2 rounded-full bg-destructive px-5 text-body font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            <TrashIcon className="h-5 w-5" />
            {busy ? t("listings.deleting") : t("listings.deleteConfirm")}
          </button>
        </div>
      </div>
    </div>
  );
}
