/**
 * Condition values. The catalogue uses "Like new"/"Acceptable"; the
 * "Typing to sell" flow (Figma UI 83:8788, corrected by the user) uses
 * six options everywhere, including "Needs repair" — see DECISIONS.md.
 */
export type Condition =
  | "New with tags"
  | "New"
  | "Very good"
  | "Good"
  | "Fair"
  | "Needs repair"
  | "Like new"
  | "Acceptable";
export type ListingStatus =
  | "Available"
  | "Reserved"
  | "Available again"
  | "Collected";

export interface Listing {
  id: string;
  title: string;
  priceCents: number;
  category: string;
  condition: Condition;
  /** Extra condition detail shown on the Detail screen, as drawn in
      Figma (e.g. "small chip on top"). */
  conditionNote?: string;
  /** e.g. "Arroios, Lisboa" */
  location: string;
  neighbourhood: string;
  /**
   * Approximate pickup coordinates. The map shows a circle around
   * them ("area only") — never an exact pin — so the seller's
   * address stays private. Absent = the listing shows no map.
   */
  latitude?: number;
  longitude?: number;
  /** metres from Arroios, as shown on the See all screen */
  distanceM: number;
  status: ListingStatus;
  seller: string;
  /** The seller's account id (Supabase listings only). Absent
      for the mock catalogue — those sellers have no account, so
      there is no real person to message. Used by "Ask seller"
      to open a real conversation with the seller. */
  sellerId?: string;
  /** Photo for the seller avatar on the detail screen (Figma
      2b/3b shows João's photo, not an initial). Only João and
      Marta have photos in public/listings; other sellers fall
      back to their initial on blush. */
  sellerAvatar?: string;
  sellerSince: string;
  sellerRating?: number;
  sellerSales?: number;
  createdAt: string;
  description: string;
  image: string;
  /**
   * Every photo of the listing, in order — the detail hero is a
   * carousel over these (Lucas, 2026-12-11: the detail must be
   * the same as the preview). The first photo is `image`. Absent
   * on listings published before this change; the detail then
   * falls back to [image]. Remote listings carry the Supabase
   * Storage URLs; local ones carry the data URLs.
   */
  photos?: string[];
  imageAlt: string;
  /**
   * The tile colour Figma drew for this listing. The components no
   * longer use it: since 2026-12-10 the tile colour is a stable
   * pseudo-random pick from the palette (see tileColor below) —
   * Lucas said the colours may be random, and the Figma Item tile /
   * Item card docs say to override the fill with any bg/tile colour.
   * The field stays as the Figma reference.
   */
  tile: string;
  brand?: string;
  /** e.g. "Painted pine" — stored with the listing, shown in review. */
  material?: string;
  weightKg?: number;
  dimensions?: string;
  pickup?: string;
  /**
   * Lowest price the seller will accept, in cents. NEVER shown to
   * buyers — Boxie only uses it to decide whether it may counter an
   * offer (see src/lib/boxie.ts). Set at publish time from the sell
   * flow's "lowest" (draft.lowest). Absent = Boxie must escalate
   * offers to the seller instead of countering.
   */
  minPriceCents?: number;
  /**
   * The rest of the sell draft, kept on the listing so editing can
   * reopen the fields exactly as the seller left them (Lucas,
   * 2026-12-11): "Let Boxie handle offers", the trust checks, and
   * the structured pickup (urgency + days + slots) behind the
   * pickup summary string. Absent on listings published before
   * this change — edit then starts those fields from the defaults
   * and keeps the original pickup summary when nothing new is
   * picked (see draftFromListing).
   */
  handleOffers?: boolean;
  stable?: boolean;
  smokeFree?: boolean;
  petFree?: boolean;
  pickupDays?: string[];
  pickupSlots?: Record<string, string[]>;
  pickupUrgency?: string;
}

/** Filter chips on the See all screen (3a, node 24:4060). */
export const EXPLORE_CHIPS = [
  "All",
  "Desks",
  "Storage",
  "Beds",
  "Armchair",
  "Table",
] as const;

export const CATEGORIES = [
  "Desks",
  "Storage",
  "Beds",
  "Armchair",
  "Tables",
  "Chairs",
  "Lighting",
] as const;

export const LISTINGS: Listing[] = [];
// The 12 Figma example listings (TONSTAD desk, sage sideboard,
// ...) were deleted on 2026-12-11 (Lucas): only listings created
// by a real account are shown now. The catalogue is built from
// the user's own listings plus the public Supabase listings
// (see useAllListings in src/lib/user-listings.ts).

export function getListingById(id: string): Listing | undefined {
  return LISTINGS.find((l) => l.id === id);
}

export function getSimilar(listing: Listing, count = 4): Listing[] {
  const sameCategory = LISTINGS.filter(
    (l) => l.id !== listing.id && l.category === listing.category,
  );
  const others = LISTINGS.filter(
    (l) => l.id !== listing.id && l.category !== listing.category,
  );
  return [...sameCategory, ...others].slice(0, count);
}

export function formatDistance(m: number): string {
  return m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${m} m`;
}

/** The ten bg/tile colours from the Design System (globals.css). */
export const TILE_COLORS = [
  "#BCD0E3", // sky
  "#EED3BB", // peach
  "#EBC6BA", // blush
  "#C8CCB2", // sage
  "#BFE0D6", // mint
  "#EBDDCB", // sand
  "#5F6B4C", // olive
  "#E2A35E", // apricot
  "#DDE6B0", // lime
  "#F1E3B6", // butter
] as const;

/**
 * A listing's tile colour, picked pseudo-randomly from the palette by
 * hashing its id (Lucas, 2026-12-10: the colours may be random; the
 * Figma Item tile / Item card docs say to override the fill with any
 * bg/tile colour). A hash — not Math.random() — so the colour is
 * stable across renders and identical on the server and the client
 * (no hydration mismatch), and the same listing keeps the same
 * colour on Home, See all and Favourites.
 */
export function tileColor(listingId: string): string {
  let hash = 5381;
  for (let i = 0; i < listingId.length; i++) {
    hash = ((hash << 5) + hash + listingId.charCodeAt(i)) | 0;
  }
  return TILE_COLORS[Math.abs(hash) % TILE_COLORS.length];
}
