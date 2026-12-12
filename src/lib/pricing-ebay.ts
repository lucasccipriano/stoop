import type { ComparableSale } from "@/lib/pricing";

/**
 * Live comparable sales from the eBay Browse API — server-only.
 *
 * This is the price source that works from anywhere, including
 * Vercel: an official API with OAuth, not a scraped page, so no
 * bot block. Free tier: 5,000 calls a day, no per-call fee
 * (eBay Developers Program; production access to the Buy APIs
 * needs a separate approval — see .env.example).
 *
 * Two honest limits, both by eBay's design:
 * - Browse returns ACTIVE listings only, never sold prices, so
 *   the suggestion comes from asking prices, not settled sales.
 * - eBay has little used furniture in Portugal, so the comps
 *   come from the configured marketplace (EBAY_DE by default:
 *   the biggest EU marketplace, prices in EUR).
 *
 * Setup: EBAY_APP_ID + EBAY_CERT_ID in .env.local (production
 * keys from developer.ebay.com). Without them this returns []
 * and the route falls back to OLX, then to the mock comps.
 */

const EBAY_API_BASE = "https://api.ebay.com";
const EBAY_KEYWORDS: Record<string, string> = {
  Sideboards: "sideboard",
  Desks: "desk",
  Beds: "bed",
  Armchairs: "armchair",
  Tables: "table",
  Chairs: "chair",
  Storage: "storage cabinet",
  Lighting: "lamp",
};

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getEbayToken(): Promise<string | null> {
  const appId = process.env.EBAY_APP_ID;
  const certId = process.env.EBAY_CERT_ID;
  if (!appId || !certId) return null;
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.token;
  }
  try {
    const res = await fetch(`${EBAY_API_BASE}/identity/v1/oauth2/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${Buffer.from(`${appId}:${certId}`).toString("base64")}`,
      },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        scope: "https://api.ebay.com/oauth/api_scope",
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      console.warn("[pricing] eBay token failed", res.status);
      return null;
    }
    const data = (await res.json()) as {
      access_token?: string;
      expires_in?: number;
    };
    if (typeof data.access_token !== "string") return null;
    cachedToken = {
      token: data.access_token,
      expiresAt: Date.now() + (data.expires_in ?? 7200) * 1000,
    };
    return cachedToken.token;
  } catch (err) {
    console.warn("[pricing] eBay token error", err);
    return null;
  }
}

export async function fetchEbayComps(category: string): Promise<ComparableSale[]> {
  const token = await getEbayToken();
  if (!token) return [];
  const keyword = EBAY_KEYWORDS[category] ?? "furniture";
  const marketplace =
    process.env.EBAY_MARKETPLACE_ID?.trim() || "EBAY_DE";
  try {
    const url = new URL(`${EBAY_API_BASE}/buy/browse/v1/item_summary/search`);
    url.searchParams.set("q", keyword);
    url.searchParams.set("limit", "50");
    url.searchParams.set(
      "filter",
      "conditions:{USED},priceCurrency:EUR,buyingOptions:{FIXED_PRICE}",
    );
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-EBAY-C-MARKETPLACE-ID": marketplace,
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      console.warn("[pricing] eBay search failed", res.status);
      return [];
    }
    const data = (await res.json()) as {
      itemSummaries?: Array<{
        title?: string;
        price?: { value?: string; currency?: string };
      }>;
    };
    const comps: ComparableSale[] = [];
    for (const item of data.itemSummaries ?? []) {
      const value = Number(item.price?.value);
      const title = typeof item.title === "string" ? item.title.trim() : "";
      if (
        item.price?.currency !== "EUR" ||
        !Number.isFinite(value) ||
        value < 5 ||
        value > 10000 ||
        title.length < 3 ||
        title.length > 120
      ) {
        continue;
      }
      comps.push({ price: Math.round(value), title, source: "eBay" });
    }
    console.log(`[pricing] eBay "${keyword}" (${marketplace}): ${comps.length} comps`);
    return comps;
  } catch (err) {
    console.warn("[pricing] eBay search error", err);
    return [];
  }
}
