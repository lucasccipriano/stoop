"use client";

import type { PhotoAnalysis } from "@/lib/photo-analysis";
import { logBoxie } from "@/lib/boxie-log";

/**
 * Ask Boxie to analyse the seller's photos (sell flow, 7a), through
 * the server route POST /api/boxie/analyse-photos.
 *
 * Never throws and never blocks publishing: any failure — route
 * unreachable, no key configured, model error, bad JSON — returns
 * { analysis: null, source: "fallback" } and the caller keeps the
 * default draft. The result is logged like a chat reply, so Lucas
 * can see in the per-account Boxie log whether a real model read
 * the photos or the fallback was used.
 *
 * Rate limit (Lucas, 2026-12-10): a 429 from the provider is
 * just a failure here — the caller caps the whole analysing
 * step at 10 seconds and falls back to the example draft, so
 * the seller never waits out the provider's minute budget.
 * (An earlier version waited 60s and retried; the 10s rule
 * superseded it.)
 */

export interface PhotoAnalysisResult {
  analysis: PhotoAnalysis | null;
  source: "model" | "fallback";
  /**
   * The model read the photos and found no furniture in any of
   * them (Lucas, 2026-12-10) — the caller shows the
   * "couldn't identify" message and sends the seller back to
   * attach another photo, instead of reviewing the example draft.
   */
  notFurniture?: boolean;
}

export async function analysePhotos(
  photos: string[],
  intent: string,
  signal?: AbortSignal,
  userId: string | null = null,
): Promise<PhotoAnalysisResult> {
  const fallback = (): PhotoAnalysisResult => ({
    analysis: null,
    source: "fallback",
  });
  try {
    const res = await fetch("/api/boxie/analyse-photos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photos, intent }),
      signal: signal ?? AbortSignal.timeout(35000),
    });
    if (!res.ok) return fallback();
    const data = (await res.json()) as {
      analysis?: unknown;
      source?: unknown;
      notFurniture?: unknown;
    };
    const analysis =
      data.analysis && typeof data.analysis === "object"
        ? (data.analysis as PhotoAnalysis)
        : null;
    const notFurniture = data.notFurniture === true;
    const result: PhotoAnalysisResult = {
      analysis,
      source:
        data.source === "model" && (analysis || notFurniture)
          ? "model"
          : "fallback",
      ...(notFurniture ? { notFurniture: true as const } : {}),
    };
    logBoxie(
      {
        at: new Date().toISOString(),
        listingId: null,
        message: `Analyse ${photos.length} photo(s): ${intent}`,
        reply: notFurniture
          ? "Photo analysis: no furniture in the photos."
          : analysis
            ? `Photo analysis (${result.source}): ${analysis.title} — ${analysis.description}`
            : "Photo analysis fell back to the default draft.",
        source: result.source === "model" ? "model" : "rules",
        action: "none",
      },
      userId,
    );
    return result;
  } catch {
    return fallback();
  }
}
