import {
  SELL_CATEGORIES,
  SELL_CONDITIONS,
  type SellDraft,
} from "@/lib/sell-draft";
import type { Condition } from "@/data/listings";

/**
 * What Boxie reads from the seller's photos when publishing
 * ("Typing to sell", 7a Analysing). The model returns this as JSON;
 * the seller reviews and corrects every field in the review steps
 * (9a–15a) before anything is published.
 *
 * Deliberately NO price: a photo cannot set a price. The asking
 * price and lowest still come from the comparable sales
 * (src/data/comps.ts, mock €100–€180 in the prototype; the real
 * product must derive them from marketplace searches). The model
 * also never measures: dimensions are its best rough estimate for
 * a typical piece of this type, flagged `dimensionsEstimated`,
 * and the seller confirms them in the edit form (10a).
 */
export interface PhotoAnalysis {
  title: string;
  description: string;
  category: string;
  material: string;
  condition: Condition;
  /** Brand only when a logo/brand is clearly visible, else "". */
  brand: string;
  heightCm: number;
  widthCm: number;
  depthCm: number;
  dimensionsEstimated: boolean;
  /** Up to 4 short labels shown as chips over the photo (9a). */
  highlights: string[];
  isFurniture: boolean;
}

export type AnalysisSource = "model" | "fallback";

function asText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function asInt(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? Math.round(value) : NaN;
  return Number.isFinite(n) ? Math.min(300, Math.max(20, n)) : fallback;
}

/**
 * Validate + sanitise a model's JSON reply. Returns null when the
 * reply is not usable — the caller then falls back to the default
 * draft (the Figma example), exactly as the flow did before the
 * model existed, instead of showing invented details.
 */
export function parsePhotoAnalysis(raw: unknown): PhotoAnalysis | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const category = asText(o.category, 40);
  const condition = asText(o.condition, 20);
  const title = asText(o.title, 80);
  const description = asText(o.description, 300);
  if (!title || !description) return null;
  if (
    !(SELL_CATEGORIES as readonly string[]).includes(category) ||
    !(SELL_CONDITIONS as readonly string[]).includes(condition)
  ) {
    return null;
  }
  const highlights = Array.isArray(o.highlights)
    ? o.highlights
        .map((h) => asText(h, 40))
        .filter((h) => h !== "")
        .slice(0, 4)
    : [];
  return {
    title,
    description,
    category,
    material: asText(o.material, 40),
    condition: condition as Condition,
    brand: asText(o.brand, 40),
    heightCm: asInt(o.heightCm, 85),
    widthCm: asInt(o.widthCm, 120),
    depthCm: asInt(o.depthCm, 45),
    dimensionsEstimated: o.dimensionsEstimated !== false,
    highlights,
    isFurniture: o.isFurniture !== false,
  };
}

/** Merge a validated analysis into the sell draft. Price, lowest, days, slots and trust toggles are untouched — they are the seller's, not the photo's. */
export function applyPhotoAnalysis(
  draft: SellDraft,
  analysis: PhotoAnalysis,
): SellDraft {
  return {
    ...draft,
    title: analysis.title,
    description: analysis.description,
    category: analysis.category,
    material: analysis.material,
    condition: analysis.condition,
    brand: analysis.brand,
    heightCm: analysis.heightCm,
    widthCm: analysis.widthCm,
    depthCm: analysis.depthCm,
    highlights:
      analysis.highlights.length > 0
        ? analysis.highlights
        : draft.highlights,
  };
}
