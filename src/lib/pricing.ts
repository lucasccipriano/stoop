/**
 * Price suggestion for the sell flow ("Typing to sell", 12a/13a).
 *
 * Boxie suggests a price from COMPARABLE SALES of similar items —
 * never from a photo and never from the model's imagination. The
 * live comps come from `src/lib/pricing-sources.ts` (OLX) and
 * `src/lib/pricing-ebay.ts` (eBay); when neither answers, the
 * price is left empty for the seller to set — there is no mock
 * fallback any more.
 *
 * Derivation (same for every live source, so the seller always
 * sees how the numbers were reached):
 * - drop prices outside €5–€10,000 and outliers outside
 *   [median × 0.4, median × 2.5];
 * - range = lowest–highest kept comp; suggested price = median,
 *   rounded to €5; lowest the seller will accept = suggested
 *   × 0.82, rounded to €5 (the mock example: €140 → €115).
 * Fewer than 4 usable comps → null, and the caller keeps the
 * default draft instead of showing a range built on nothing.
 */

export interface ComparableSale {
  price: number;
  title?: string;
  source?: string;
}

export interface PriceSuggestion {
  min: number;
  max: number;
  suggested: number;
  lowest: number;
  count: number;
  /** "live": comps came from a marketplace. "none": no source
      answered and the price is left empty (all values 0) for
      the seller to fill in — there is no mock fallback. */
  source: "live" | "none";
  /** Which provider the live comps came from, when source is "live". */
  provider?: "OLX" | "eBay";
  comps: ComparableSale[];
}

function roundTo5(n: number): number {
  return Math.round(n / 5) * 5;
}

function median(values: number[]): number {
  // Lower middle for an even count: with the mock comps
  // [100,120,140,150,165,180] this gives 140 — the Figma
  // example — instead of 145.
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor((sorted.length - 1) / 2)];
}

export function derivePriceSuggestion(
  comps: ComparableSale[],
  source: "live",
): PriceSuggestion | null {
  const prices = comps
    .map((c) => c.price)
    .filter((p) => Number.isFinite(p) && p >= 5 && p <= 10000);
  if (prices.length < 4) return null;
  const med = median(prices);
  const kept = prices
    .filter((p) => p >= med * 0.4 && p <= med * 2.5)
    .sort((a, b) => a - b);
  if (kept.length < 4) return null;
  const suggested = roundTo5(median(kept));
  const lowest = Math.min(suggested - 5, roundTo5(suggested * 0.82));
  return {
    min: kept[0],
    max: kept[kept.length - 1],
    suggested,
    lowest: Math.max(5, lowest),
    count: kept.length,
    source,
    comps: comps
      .filter((c) => kept.includes(c.price))
      .slice(0, 12)
      .map((c) => ({ price: c.price, title: c.title, source: c.source })),
  };
}
