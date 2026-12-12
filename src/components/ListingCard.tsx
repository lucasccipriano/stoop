"use client";

import Image from "next/image";
import Link from "next/link";
import type { Listing } from "@/data/listings";
import { formatDistance, tileColor } from "@/data/listings";
import { formatPrice } from "@/lib/format";
import FavoriteButton from "@/components/FavoriteButton";
import { useLanguage } from "@/context/LanguageContext";

/**
 * Mosaic tile on Home (1a, node 9:2822; 2a, node 24:3513): photo on a
 * pastel tile with padding 8, white price pill (h20, Tag 11 SemiBold)
 * at the bottom-left, 12px from the tile's edges (Item card Small).
 * The photo has radius 16 (Figma --radius-lg) — the 1:1 audit had
 * read it as straight corners; 2a shows the rounded image. The tile
 * colour is a stable pseudo-random pick from the palette per listing
 * id (see tileColor), so the mosaic mixes the colours instead of
 * repeating Figma's fixed assignment. No title or distance on Home
 * — price only. The mosaic is a single container with radius 24
 * (see page.tsx).
 */
export function MosaicTile({
  listing,
  className = "",
  priority = false,
}: {
  listing: Listing;
  className?: string;
  /** Above the fold (first tile): load eagerly — a lazy LCP
      image warns in the terminal (Lucas, 2026-12-10). */
  priority?: boolean;
}) {
  return (
    <Link
      href={`/anuncio/${listing.id}`}
      aria-label={`${listing.title}, ${formatPrice(listing.priceCents)}`}
      className={`relative block overflow-hidden p-2 transition-shadow hover:shadow-[0_8px_20px_rgba(42,33,27,0.12)] ${className}`}
      style={{ backgroundColor: tileColor(listing.id) }}
    >
      <Image
        src={listing.image}
        alt=""
        width={400}
        height={400}
        className="h-full w-full rounded-2xl object-cover"
        priority={priority}
        loading={priority ? "eager" : "lazy"}
      />
      <span className="absolute bottom-3 left-3 flex h-5 items-center rounded-full bg-white px-2 text-[11px] font-semibold leading-[14px] text-ink">
        {formatPrice(listing.priceCents)}
      </span>
    </Link>
  );
}

/**
 * Item card (Large) on See all (3a, node 24:4060): 173×240, photo 190
 * tall with radius 24 on a pastel tile, title 14px + "€price · distance"
 * below. Figma defines a 44px heart top-right but it is clipped out of
 * the render; here it is placed visibly top-right (see DECISIONS.md).
 */
export default function ListingCard({
  listing,
  priority = false,
}: {
  listing: Listing;
  /** Above the fold (first card): load eagerly — a lazy LCP
      image warns in the terminal (Lucas, 2026-12-10). */
  priority?: boolean;
}) {
  const { t } = useLanguage();
  return (
    <article className="flex flex-col gap-2">
      <div
        className="relative overflow-hidden rounded-3xl p-2 transition-shadow hover:shadow-[0_8px_20px_rgba(42,33,27,0.12)]"
        style={{ backgroundColor: tileColor(listing.id) }}
      >
        <Link
          href={`/anuncio/${listing.id}`}
          aria-label={`${t("detail.viewListing")} ${listing.title}`}
          tabIndex={-1}
        >
          <Image
            src={listing.image}
            alt={listing.imageAlt}
            width={800}
            height={600}
            className="h-[190px] w-full rounded-2xl object-cover"
            priority={priority}
            loading={priority ? "eager" : "lazy"}
          />
        </Link>
        <div className="absolute right-4 top-4">
          <FavoriteButton
            listingId={listing.id}
            listingTitle={listing.title}
          />
        </div>
      </div>
      <div className="px-1">
        <h3 className="text-sm leading-5 text-ink">
          <Link
            href={`/anuncio/${listing.id}`}
            className="hover:underline"
          >
            {listing.title}
          </Link>
        </h3>
        <p className="mt-0.5 flex items-baseline gap-1.5">
          <span className="text-[15px] font-semibold leading-5 text-ink">
            {formatPrice(listing.priceCents)}
          </span>
          <span className="text-xs leading-4 text-ink-secondary">
            · {formatDistance(listing.distanceM)}
          </span>
        </p>
      </div>
    </article>
  );
}
