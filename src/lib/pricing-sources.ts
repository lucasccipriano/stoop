import type { ComparableSale } from "@/lib/pricing";

/**
 * Live comparable sales for the price suggestion, from a
 * marketplace search — server-only (runs in the API route, never
 * in the browser).
 *
 * Source: OLX Portugal search (https://www.olx.pt/q-<term>/),
 * the marketplace where Lisbon second-hand furniture actually
 * sells. The search page embeds its listings as JSON in a
 * `<script id="__NEXT_DATA__">` tag; this walks that JSON for
 * objects with a title and a price, accepting the shapes OLX
 * uses, instead of scraping rendered HTML.
 *
 * Fragile by nature — marketplaces block bots and change their
 * pages. Everything here is defensive: browser-like headers,
 * an 8s timeout, captcha detection, strict price/title
 * validation, and an empty result (never an error) when the
 * source does not answer. The route then falls back to the mock
 * comps and says so. If OLX stops answering from the server,
 * add another provider here — the route and the UI do not care
 * where the comps came from, only whether they are live.
 */

const OLX_SEARCH_TERMS: Record<string, string> = {
  Sideboards: "aparador",
  Desks: "secretaria",
  Beds: "cama",
  Armchairs: "poltrona",
  Tables: "mesa",
  Chairs: "cadeira",
  Storage: "movel-arrumacao",
  Lighting: "candeeiro",
};

const MAX_COMPS = 30;

function priceFrom(node: Record<string, unknown>): number | null {
  const raw = node.price;
  if (typeof raw === "number") return raw;
  if (raw && typeof raw === "object") {
    const o = raw as Record<string, unknown>;
    for (const key of ["value", "amount", "regularPrice"]) {
      if (typeof o[key] === "number") return o[key] as number;
    }
    if (typeof o.display === "string") {
      const n = Number(o.display.replace(/[^\d.,]/g, "").replace(",", "."));
      if (Number.isFinite(n)) return n;
    }
  }
  if (typeof raw === "string") {
    const n = Number(raw.replace(/[^\d.,]/g, "").replace(",", "."));
    if (Number.isFinite(n)) return n;
  }
  if (Array.isArray(node.params)) {
    const param = node.params.find(
      (p): p is Record<string, unknown> =>
        !!p && typeof p === "object" && (p as Record<string, unknown>).key === "price",
    );
    if (param && typeof param.value === "string") {
      const n = Number(param.value.replace(/[^\d.,]/g, "").replace(",", "."));
      if (Number.isFinite(n)) return n;
    }
  }
  return null;
}

/** Deep-walk any JSON value collecting {title, price} objects. */
function collectComps(value: unknown, out: ComparableSale[]): void {
  if (out.length >= MAX_COMPS || !value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    for (const item of value) collectComps(item, out);
    return;
  }
  const node = value as Record<string, unknown>;
  const title =
    typeof node.title === "string"
      ? node.title
      : typeof node.name === "string"
        ? node.name
        : "";
  const price = priceFrom(node);
  if (
    title.trim().length >= 3 &&
    title.trim().length <= 120 &&
    price != null &&
    price >= 5 &&
    price <= 10000
  ) {
    out.push({ price: Math.round(price), title: title.trim(), source: "OLX" });
    return;
  }
  for (const child of Object.values(node)) collectComps(child, out);
}

export async function fetchLiveComps(category: string): Promise<ComparableSale[]> {
  const term = OLX_SEARCH_TERMS[category] ?? "movel";
  const url = `https://www.olx.pt/q-${term}/`;
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
        "Accept-Language": "pt-PT,pt;q=0.9",
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.warn("[pricing] OLX search failed", res.status);
      return [];
    }
    const html = await res.text();
    if (/captcha/i.test(html) && !html.includes("__NEXT_DATA__")) {
      console.warn("[pricing] OLX returned a captcha page");
      return [];
    }
    const match = html.match(
      /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/,
    );
    if (!match) {
      console.warn("[pricing] OLX page has no embedded listing data");
      return [];
    }
    let data: unknown = null;
    try {
      data = JSON.parse(match[1]);
    } catch {
      console.warn("[pricing] OLX embedded data is not valid JSON");
      return [];
    }
    const comps: ComparableSale[] = [];
    collectComps(data, comps);
    // Dedupe by title + price, keep the cheapest-first order OLX gives.
    const seen = new Set<string>();
    const unique = comps.filter((c) => {
      const key = `${c.title}|${c.price}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    console.log(`[pricing] OLX "${term}": ${unique.length} comps`);
    return unique;
  } catch (err) {
    console.warn("[pricing] OLX search error", err);
    return [];
  }
}
