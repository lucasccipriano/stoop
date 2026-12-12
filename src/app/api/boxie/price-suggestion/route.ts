import { NextResponse } from "next/server";
import { derivePriceSuggestion } from "@/lib/pricing";
import { fetchEbayComps } from "@/lib/pricing-ebay";
import { fetchLiveComps } from "@/lib/pricing-sources";
import { SELL_CATEGORIES } from "@/lib/sell-draft";

/**
 * Boxie price suggestion — POST /api/boxie/price-suggestion
 * { title?, category, condition? }
 * → { min, max, suggested, lowest, count, source: "live" | "fallback", provider?, comps }
 *
 * "Real price from searches": the route searches marketplaces
 * for similar items and derives the range + suggested price
 * from the actual listing prices (see src/lib/pricing.ts).
 * Sources are tried in order:
 * 1. eBay Browse API (src/lib/pricing-ebay.ts) — official API,
 *    works from anywhere including Vercel, free tier 5,000
 *    calls/day; needs EBAY_APP_ID + EBAY_CERT_ID, and only
 *    returns active (not sold) listings.
 * 2. OLX Portugal (src/lib/pricing-sources.ts) — the most
 *    local prices, but a scraped page: it works from a home
 *    network and is usually bot-blocked from datacentres
 *    (Vercel included).
 * When neither source answers, the price is left EMPTY
 * (`source: "none"`, all values 0) — there is no mock
 * fallback any more. The sell flow then makes the seller set
 * the price by hand (the step-3 Continue stays disabled until
 * the price is above €0).
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { title?: unknown; category?: unknown; condition?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const category = typeof body.category === "string" ? body.category : "";
  if (!(SELL_CATEGORIES as readonly string[]).includes(category)) {
    return NextResponse.json(
      { error: "A valid category is required" },
      { status: 400 },
    );
  }

  const ebay = await fetchEbayComps(category);
  const ebaySuggestion = derivePriceSuggestion(ebay, "live");
  if (ebaySuggestion) {
    console.log(
      `[pricing] live eBay ${category}: €${ebaySuggestion.min}–€${ebaySuggestion.max}, suggested €${ebaySuggestion.suggested} (${ebaySuggestion.count} comps)`,
    );
    return NextResponse.json({ ...ebaySuggestion, provider: "eBay" });
  }

  const live = await fetchLiveComps(category);
  const olxSuggestion = derivePriceSuggestion(live, "live");
  if (olxSuggestion) {
    console.log(
      `[pricing] live OLX ${category}: €${olxSuggestion.min}–€${olxSuggestion.max}, suggested €${olxSuggestion.suggested} (${olxSuggestion.count} comps)`,
    );
    return NextResponse.json({ ...olxSuggestion, provider: "OLX" });
  }

  // Neither source answered: no mock fallback any more — the
  // seller sets the price by hand (see SellReview step 3).
  console.log("[pricing] no live source answered, price left empty");
  return NextResponse.json({
    min: 0,
    max: 0,
    suggested: 0,
    lowest: 0,
    count: 0,
    source: "none",
    comps: [],
  });
}
