"use client";

import type { PriceSuggestion } from "@/lib/pricing";

/**
 * Ask Boxie for a real price suggestion (sell flow, step 3),
 * through POST /api/boxie/price-suggestion.
 *
 * Never throws and never blocks publishing: any failure returns
 * null and the caller keeps the default draft price. When the
 * route answers but no marketplace did, it returns
 * `source: "none"` with all values 0 — the caller writes that
 * into the draft, so the seller has to set the price by hand.
 */
export async function suggestPrice(
  category: string,
  title: string,
  signal?: AbortSignal,
): Promise<PriceSuggestion | null> {
  try {
    const res = await fetch("/api/boxie/price-suggestion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category, title }),
      signal: signal ?? AbortSignal.timeout(15000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<PriceSuggestion>;
    if (
      typeof data.suggested !== "number" ||
      typeof data.lowest !== "number" ||
      typeof data.min !== "number" ||
      typeof data.max !== "number" ||
      !Array.isArray(data.comps)
    ) {
      return null;
    }
    return data as PriceSuggestion;
  } catch {
    return null;
  }
}
