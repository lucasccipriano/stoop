"use client";

import { useFavorites } from "@/context/FavoritesContext";
import { HeartIcon } from "@/components/icons";

/**
 * Save button from the See all screen (3a): 44px white circle with a
 * 20px heart — outline ink when unsaved, filled terracotta when saved.
 * Figma has no save button on the Detail screen (2b/3b); saving happens
 * from Home / See all, and Picks lists what was saved.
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
      className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm transition-transform hover:scale-105 hover:bg-surface"
    >
      <HeartIcon
        filled={active}
        className={`h-5 w-5 ${active ? "text-accent" : "text-ink"}`}
      />
    </button>
  );
}
