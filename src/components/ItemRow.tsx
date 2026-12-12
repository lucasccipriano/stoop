import Image from "next/image";
import Link from "next/link";
import type { Listing } from "@/data/listings";
import { formatPrice } from "@/lib/format";

/**
 * Item row on Picks (1b, node 24:5333): 358×96, bg #F6F3EF, radius 24,
 * padding 12, gap 12. Thumbnail 72×72 radius 16; title 16px SemiBold
 * ink (short title, e.g. "TONSTAD" — the Figma row shows no long
 * suffix); meta line "€price · status" 14px #6F6359. No per-row save
 * button.
 */
export default function ItemRow({ listing }: { listing: Listing }) {
  const shortTitle = listing.title.split(" - ")[0];
  return (
    <li>
      <Link
        href={`/anuncio/${listing.id}`}
        className="flex items-center gap-3 rounded-3xl bg-surface p-3 transition-shadow hover:shadow-[0_8px_20px_rgba(42,33,27,0.12)]"
      >
        <Image
          src={listing.image}
          alt=""
          width={144}
          height={144}
          className="h-[72px] w-[72px] shrink-0 rounded-2xl object-cover"
          loading="lazy"
        />
        <span className="flex min-w-0 flex-col gap-1">
          <span className="truncate text-base font-semibold leading-[22px] text-ink">
            {shortTitle}
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            {formatPrice(listing.priceCents)} · {listing.status}
          </span>
        </span>
      </Link>
    </li>
  );
}
