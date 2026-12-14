"use client";

import Image from "next/image";
import Link from "next/link";
import type { Listing } from "@/data/listings";
import { formatDistance, tileColor } from "@/data/listings";
import { formatPrice } from "@/lib/format";
import FavoriteButton from "@/components/FavoriteButton";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { haversineKm } from "@/lib/nearby-users";

/**
 * Mosaic tile on Home — Replica geometry (DS 3.0): 114×150 at
 * the 358px column, radius 16, price label inside the tile at
 * the bottom-left, inset 8, Subheadline Semibold in the label
 * colour. The white pill behind the price is kept from the
 * pre-DS tile: the Replica draws the label over flat tile
 * fills, but here it sits over a photo, where bare label text
 * would not always read (flagged in DECISIONS.md). Photo on a
 * pastel tile with padding 8; the tile colour is a stable
 * pseudo-random pick from the palette per listing id (see
 * tileColor). No title or distance on Home — price only.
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
      className={`relative block overflow-hidden rounded-2xl p-2 transition-shadow hover:shadow-[0_8px_20px_rgba(42,33,27,0.12)] ${className}`}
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
      <span className="absolute bottom-2 left-2 flex items-center rounded-full bg-white px-2 py-0.5 text-subheadline font-semibold text-ink">
        {formatPrice(listing.priceCents)}
      </span>
    </Link>
  );
}

/**
 * Item card (DS 3.0 ListingCard): photo 150 tall, radius 16, on a
 * pastel tile (the DS defines no tile tokens — the palette stays);
 * the save button sits 12px from the photo's top-right. Text
 * order follows the DS: price (Body Semibold), title
 * (Subheadline), meta "place · distance" (Footnote, tertiary).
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
  const { profile } = useAuth();
  // Real distance (Lucas, 2026-12-12: "preciso dos valores
  // certos aqui da distancia do anuncio pra onde o usuario
  // esta"): computed live from the viewer's saved coordinates
  // to the listing's pickup coordinates. The stored
  // `distanceM` was a mock-era field hardcoded to 0 in every
  // construction path, so every card read "· 0 m". When
  // either side has no coordinates, the card shows the place
  // only — no invented distance.
  const rawDistanceM =
    profile?.latitude != null &&
    profile?.longitude != null &&
    listing.latitude != null &&
    listing.longitude != null
      ? haversineKm(
          profile.latitude,
          profile.longitude,
          listing.latitude,
          listing.longitude,
        ) * 1000
      : null;
  const distanceM =
    rawDistanceM == null
      ? null
      : rawDistanceM >= 1000
        ? Math.round(rawDistanceM)
        : Math.round(rawDistanceM / 10) * 10;
  return (
    <article className="flex flex-col gap-2">
      <div
        className="relative overflow-hidden rounded-2xl p-2 transition-shadow hover:shadow-[0_8px_20px_rgba(42,33,27,0.12)]"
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
            className="h-[150px] w-full rounded-2xl object-cover"
            priority={priority}
            loading={priority ? "eager" : "lazy"}
          />
        </Link>
        <div className="absolute right-1.5 top-1.5">
          <FavoriteButton
            listingId={listing.id}
            listingTitle={listing.title}
          />
        </div>
      </div>
      <div className="px-1">
        <p className="text-body font-semibold text-ink">
          {formatPrice(listing.priceCents)}
        </p>
        <h3 className="mt-0.5 text-subheadline text-ink">
          <Link
            href={`/anuncio/${listing.id}`}
            className="hover:underline"
          >
            {listing.title}
          </Link>
        </h3>
        <p className="mt-0.5 text-footnote text-ink-tertiary">
          {listing.location}
          {distanceM != null && <> · {formatDistance(distanceM)}</>}
        </p>
      </div>
    </article>
  );
}
