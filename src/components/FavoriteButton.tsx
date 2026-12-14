"use client";

import { useFavorites } from "@/context/FavoritesContext";
import { HeartIcon } from "@/components/icons";

/**
 * Save button (DS 3.0 ListingCard): a 32px white circle with the
 * heart, carried on a 44px hit area (the DS minimum target).
 * Outline ink when unsaved, filled terracotta when saved.
 */
export default function FavoriteButton({
  listingId,
  listingTitle,
}: {
  listingId: string;
  listingTitle: string;
}) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(listingId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        toggleFavorite(listingId);
      }}
      aria-pressed={active}
      aria-label={
        active
          ? `Remove "${listingTitle}" from your picks`
          : `Save "${listingTitle}" to your picks`
      }
      className="flex h-11 w-11 items-center justify-center rounded-full transition-transform hover:scale-105"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm">
        <HeartIcon
          filled={active}
          className={`h-[18px] w-[18px] ${active ? "text-accent" : "text-ink"}`}
        />
      </span>
    </button>
  );
}
