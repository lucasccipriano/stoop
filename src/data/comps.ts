/**
 * Comparable sales for Boxie's price suggestion ("Typing to sell", 9a/12a).
 *
 * In the prototype these are MOCK values. The price range is a RANGE of
 * similar items sold nearby — not a single value, and not an error when
 * different screens show the same range. They are the DEFAULT DRAFT
 * example (the Figma screens show €100–€180, suggested €140, lowest
 * €115, "6 sold nearby"). Since 2026-12-09 the price route
 * (/api/boxie/price-suggestion) replaces them with live eBay/OLX
 * listings when a source answers — and when neither answers the
 * price is left EMPTY for the seller to set, with no mock fallback
 * (see src/lib/pricing.ts). In the real product, Boxie must set
 * these values from searches across marketplaces (see DECISIONS.md);
 * here they come from this list until the route answers.
 *
 * One consistent range is used across the whole flow: €100–€180,
 * 6 sold nearby (the 12a values). Suggested asking price €140,
 * lowest the seller will accept €115.
 */
export interface ComparableSale {
  /** Sale price in euros (whole euros, as Figma shows). */
  price: number;
}

export const COMPARABLE_SALES: ComparableSale[] = [
  { price: 100 },
  { price: 120 },
  { price: 140 },
  { price: 150 },
  { price: 165 },
  { price: 180 },
];

export const COMPS_COUNT = COMPARABLE_SALES.length; // 6 sold nearby

export const COMPS_MIN = Math.min(
  ...COMPARABLE_SALES.map((sale) => sale.price),
); // €100

export const COMPS_MAX = Math.max(
  ...COMPARABLE_SALES.map((sale) => sale.price),
); // €180

/** Boxie's suggested asking price for the example sideboard. */
export const SUGGESTED_PRICE = 140;

/** Lowest price the seller will accept (never shown to buyers). */
export const SUGGESTED_LOWEST = 115;
