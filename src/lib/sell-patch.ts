import {
  pickupDaysForUrgency,
  SELL_CATEGORIES,
  SELL_CONDITIONS,
  TIME_SLOTS,
  URGENCY_CHIPS,
  type SellDraft,
} from "@/lib/sell-draft";

/**
 * Draft patch for the sell assistant — what Boxie may change in
 * the listing while the seller types in the publish flow, and
 * what it may never touch.
 *
 * Allowed: title, description, category, material, condition,
 * height/width/depth, brand, weight, price, lowest, urgency,
 * the four trust toggles — and pickup days/slots. Days are day
 * keys ("T 17") inside the current urgency's range — the range
 * comes from the real calendar (see pickupDaysForUrgency), so a
 * day the model or the rules invent outside the range is
 * dropped; slots map a day key to TIME_SLOTS labels
 * ("Morning · 9–12" … "Evening · 18–21"). A day the seller asks
 * to add gets the time they named, or no slot yet (step 5 then
 * asks them to pick one). Adding a day outside the current
 * window widens the urgency to the smallest window that
 * contains it ("This week" → "In two weeks" → "This month") —
 * the seller's availability is the ground truth, so a Tuesday
 * named on a Thursday is next Tuesday, not a refusal. A day
 * beyond this month cannot be covered and is dropped.
 * NEVER: comps (they come from marketplace searches),
 * highlights (they come from the photo analysis).
 *
 * Every value is validated here, server-side, whether it came
 * from the model or from the rules fallback — the model never
 * writes to the draft directly. Numbers are clamped to sane
 * ranges; strings are capped; category/condition/urgency must
 * match the allowlists. `lowest` is kept below the asking
 * price whenever the price is above €0 (0/0 means "not set
 * yet" and stays valid).
 */

export type SellPatch = Partial<
  Pick<
    SellDraft,
    | "title"
    | "description"
    | "category"
    | "material"
    | "condition"
    | "heightCm"
    | "widthCm"
    | "depthCm"
    | "brand"
    | "weightKg"
    | "price"
    | "lowest"
    | "urgency"
    | "handleOffers"
    | "stable"
    | "smokeFree"
    | "petFree"
    | "days"
    | "slots"
  >
>;

function cleanDays(value: unknown, urgency: string): string[] | null {
  if (!Array.isArray(value)) return null;
  const order = pickupDaysForUrgency(urgency).map((d) => d.key);
  const kept = [...new Set(
    value.filter(
      (d): d is string => typeof d === "string" && order.includes(d),
    ),
  )].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return kept;
}

function cleanSlots(
  value: unknown,
  days: string[],
): Record<string, string[]> | null {
  if (!value || typeof value !== "object") return null;
  const out: Record<string, string[]> = {};
  for (const [day, raw] of Object.entries(
    value as Record<string, unknown>,
  )) {
    if (!days.includes(day) || !Array.isArray(raw)) continue;
    const kept = [...new Set(
      raw.filter(
        (s): s is string =>
          typeof s === "string" &&
          (TIME_SLOTS as readonly string[]).includes(s),
      ),
    )];
    if (kept.length > 0) out[day] = kept;
  }
  return out;
}

function cleanString(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const clean = value.trim().replace(/\s+/g, " ");
  if (clean.length === 0 || clean.length > max) return null;
  return clean;
}

function cleanInt(value: unknown, min: number, max: number): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const n = Math.round(value);
  if (n < min || n > max) return null;
  return n;
}

export function validateSellPatch(
  patch: unknown,
  draft: SellDraft,
): SellPatch {
  if (!patch || typeof patch !== "object") return {};
  const p = patch as Record<string, unknown>;
  const out: SellPatch = {};

  const title = cleanString(p.title, 120);
  if (title) out.title = title;
  const description = cleanString(p.description, 600);
  if (description) out.description = description;
  if (
    typeof p.category === "string" &&
    (SELL_CATEGORIES as readonly string[]).includes(p.category)
  ) {
    out.category = p.category;
  }
  const material = cleanString(p.material, 80);
  if (material) out.material = material;
  if (
    typeof p.condition === "string" &&
    (SELL_CONDITIONS as readonly string[]).includes(p.condition)
  ) {
    out.condition = p.condition as SellDraft["condition"];
  }
  const height = cleanInt(p.heightCm, 20, 300);
  if (height != null) out.heightCm = height;
  const width = cleanInt(p.widthCm, 20, 300);
  if (width != null) out.widthCm = width;
  const depth = cleanInt(p.depthCm, 20, 300);
  if (depth != null) out.depthCm = depth;
  const brand = cleanString(p.brand, 80);
  if (brand) out.brand = brand;
  const weight = cleanInt(p.weightKg, 0, 500);
  if (weight != null) out.weightKg = weight;
  const price = cleanInt(p.price, 0, 10000);
  if (price != null) out.price = price;
  const lowest = cleanInt(p.lowest, 0, 10000);
  if (lowest != null) out.lowest = lowest;
  if (
    typeof p.urgency === "string" &&
    (URGENCY_CHIPS as readonly string[]).includes(p.urgency)
  ) {
    out.urgency = p.urgency;
  }
  for (const key of ["handleOffers", "stable", "smokeFree", "petFree"] as const) {
    if (typeof p[key] === "boolean") out[key] = p[key];
  }

  // Pickup days/slots: a patched day list replaces the old one;
  // slots are kept for days that stay, replaced when the patch
  // sets them, and dropped for days that go. Days are validated
  // against the final urgency's range (the patch may set urgency
  // and days together). Adding a day outside the current window
  // widens the urgency to the smallest window containing it;
  // a day beyond this month is dropped (no window covers it).
  const finalUrgency = out.urgency ?? draft.urgency;
  const rawDays =
    Array.isArray(p.days) && p.days.length > 0
      ? p.days.filter((d): d is string => typeof d === "string")
      : null;
  let dayUrgency = finalUrgency;
  if (rawDays) {
    const covers = (u: string) =>
      rawDays.every((k) =>
        pickupDaysForUrgency(u).some((d) => d.key === k),
      );
    if (!covers(finalUrgency)) {
      const wider = (["This week", "In two weeks", "This month"] as const).find(
        (u) => covers(u),
      );
      if (wider) {
        dayUrgency = wider;
        out.urgency = wider;
      } else {
        dayUrgency = "This month";
      }
    }
  }
  const patchedDays = cleanDays(p.days, dayUrgency);
  const finalDays = patchedDays ?? draft.days;
  const patchedSlots = cleanSlots(p.slots, finalDays);
  if (patchedDays || patchedSlots) {
    const finalSlots: Record<string, string[]> = {};
    for (const day of finalDays) {
      const kept = patchedSlots?.[day] ?? draft.slots[day] ?? [];
      if (kept.length > 0) finalSlots[day] = kept;
    }
    out.days = finalDays;
    out.slots = finalSlots;
  }

  // Keep lowest below the asking price; 0/0 stays valid ("not set").
  const finalPrice = out.price ?? draft.price;
  const finalLowest = out.lowest ?? draft.lowest;
  if (finalPrice > 0 && finalLowest >= finalPrice) {
    out.lowest = Math.max(0, finalPrice - 5);
  }
  if (finalPrice === 0) out.lowest = 0;
  return out;
}
