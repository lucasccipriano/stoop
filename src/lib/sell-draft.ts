import { COMPARABLE_SALES, SUGGESTED_LOWEST, SUGGESTED_PRICE } from "@/data/comps";
import type { Condition, Listing } from "@/data/listings";
import {
  slotLabel,
  urgencyLabel,
  weekdayShort,
  type Lang,
} from "@/lib/i18n";

/**
 * The draft listing Boxie builds with the seller in the "Typing to sell"
 * flow (Figma UI, section 83:8788). Values below are the Figma example —
 * the sage sideboard — with the user's corrections applied (see
 * DECISIONS.md): the description is the sideboard's, not the desk text
 * from 16a, and the dimensions are 85 × 120 × 45 cm (H×W×D) throughout.
 */
export const SELL_CONDITIONS: Condition[] = [
  "New with tags",
  "New",
  "Very good",
  "Good",
  "Fair",
  "Needs repair",
];

/** Condition meter on 9a: 5 bars, filled per condition. */
export const CONDITION_BARS: Record<Condition, number> = {
  "New with tags": 5,
  New: 5,
  "Very good": 4,
  Good: 3,
  Fair: 2,
  "Needs repair": 1,
  "Like new": 4,
  Acceptable: 2,
};

export const SELL_CATEGORIES = [
  "Sideboards",
  "Desks",
  "Beds",
  "Armchairs",
  "Tables",
  "Chairs",
  "Storage",
  "Lighting",
] as const;

export interface SellDraft {
  title: string;
  description: string;
  category: string;
  material: string;
  condition: Condition;
  heightCm: number;
  widthCm: number;
  depthCm: number;
  brand: string;
  weightKg: number;
  price: number;
  lowest: number;
  /** Comparable sale prices behind the suggested price (12a). Mock
      by default; replaced by live marketplace prices when the
      price route answers (see src/lib/pricing.ts). */
  comps: number[];
  handleOffers: boolean;
  stable: boolean;
  smokeFree: boolean;
  petFree: boolean;
  urgency: string;
  /** Short labels shown as chips over the photo in step 1 (9a). */
  highlights: string[];
  /** Day keys selected — always inside the current urgency's range
      (see pickupDaysForUrgency), e.g. ["S 12", "S 13"]. */
  days: string[];
  /** Selected slot labels per day key, e.g. { "S 12": ["Lunch · 12–15"] }. */
  slots: Record<string, string[]>;
}

export const DEFAULT_DRAFT: SellDraft = {
  title: "Sage sideboard, brass handles",
  description:
    "Hand-painted, solid and roomy. Small chip on the top, shown in photo 3.",
  category: "Sideboards",
  material: "Painted pine",
  condition: "Good",
  heightCm: 85,
  widthCm: 120,
  depthCm: 45,
  brand: "IKEA",
  weightKg: 38,
  price: SUGGESTED_PRICE,
  lowest: SUGGESTED_LOWEST,
  comps: COMPARABLE_SALES.map((s) => s.price),
  handleOffers: true,
  // Quick-check toggles (Lucas, 2026-12-10): they start OFF — the
  // seller turns on only what they can confirm, so a listing
  // never claims stable / smoke-free / pet-free by default.
  stable: false,
  smokeFree: false,
  petFree: false,
  urgency: "",
  highlights: ["2 doors · 2 drawers", "Sage green", "Brass", "Small chip on top"],
  days: [],
  slots: {},
};

export const URGENCY_CHIPS = [
  "ASAP",
  "This week",
  "In two weeks",
  "This month",
  "No rush",
] as const;

/**
 * When the photo analysis fails (e.g. Groq 429 on the free tier)
 * there is no analysis to merge — and the seller must fill the
 * listing in by hand instead of getting the example draft (Lucas,
 * 2026-12-10). Blank every field the analysis would have set,
 * but only when it still holds the example value: anything the
 * seller already said in the chat (and the assistant patched
 * into the draft) is kept. `condition: ""` is the "not chosen"
 * state — the form shows no chip selected until the seller
 * picks one.
 */
export function blankExampleFields(d: SellDraft): SellDraft {
  const blank = (v: string, example: string) => (v === example ? "" : v);
  return {
    ...d,
    title: blank(d.title, DEFAULT_DRAFT.title),
    description: blank(d.description, DEFAULT_DRAFT.description),
    category: blank(d.category, DEFAULT_DRAFT.category),
    material: blank(d.material, DEFAULT_DRAFT.material),
    condition:
      d.condition === DEFAULT_DRAFT.condition
        ? ("" as Condition)
        : d.condition,
    heightCm: d.heightCm === DEFAULT_DRAFT.heightCm ? 0 : d.heightCm,
    widthCm: d.widthCm === DEFAULT_DRAFT.widthCm ? 0 : d.widthCm,
    depthCm: d.depthCm === DEFAULT_DRAFT.depthCm ? 0 : d.depthCm,
    brand: blank(d.brand, DEFAULT_DRAFT.brand),
    weightKg: d.weightKg === DEFAULT_DRAFT.weightKg ? 0 : d.weightKg,
    highlights:
      JSON.stringify(d.highlights) ===
      JSON.stringify(DEFAULT_DRAFT.highlights)
        ? []
        : d.highlights,
  };
}

export interface PickupDay {
  key: string;
  short: string;
  label: string;
  weekday: string;
}

const WEEKDAY_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];
const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function pickupDay(date: Date): PickupDay {
  const key = `${WEEKDAY_LETTERS[date.getDay()]} ${date.getDate()}`;
  return {
    key,
    short: key,
    label: `${WEEKDAY_NAMES[date.getDay()]} ${date.getDate()}`,
    weekday: WEEKDAY_NAMES[date.getDay()],
  };
}

function daysBetween(start: Date, end: Date): PickupDay[] {
  const out: PickupDay[] = [];
  const d = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const last = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  while (d <= last) {
    out.push(pickupDay(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

/**
 * Pickup days for an urgency, from the real calendar — never the
 * fixed Figma week (Dec 16–22) the prototype used to show. The
 * range always starts today: past days are never offered.
 * - "ASAP" / "This week": today through Sunday of this week.
 * - "In two weeks": the next 14 days (today + 13).
 * - "This month": today through the last day of this month.
 * - "No rush" / nothing picked yet: no days at all.
 * Keys keep the canonical "W 17" shape (weekday initial +
 * day-of-month), so slots, summaries and patches keep working.
 */
export function pickupDaysForUrgency(
  urgency: string,
  now: Date = new Date(),
): PickupDay[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (urgency === "ASAP" || urgency === "This week") {
    const sunday = new Date(today);
    sunday.setDate(today.getDate() + ((7 - today.getDay()) % 7));
    return daysBetween(today, sunday);
  }
  if (urgency === "In two weeks") {
    const end = new Date(today);
    end.setDate(today.getDate() + 13);
    return daysBetween(today, end);
  }
  if (urgency === "This month") {
    const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    return daysBetween(today, end);
  }
  return [];
}

export const TIME_SLOTS = [
  "Morning · 9–12",
  "Lunch · 12–15",
  "Afternoon · 15–18",
  "Evening · 18–21",
] as const;

/**
 * True when every day in the urgency window is picked and every
 * picked day has all four time slots — the "any day, any time"
 * expansion (Lucas, 2026-12-10). The review steps show this state
 * with everything selected instead of hiding the chips, so the
 * seller sees what the assistant set and can narrow it down.
 */
export function isFullPickupExpansion(
  days: string[],
  slots: Record<string, string[]>,
  urgency: string,
): boolean {
  const windowDays = pickupDaysForUrgency(urgency).map((d) => d.key);
  if (windowDays.length === 0 || days.length === 0) return false;
  return (
    windowDays.every((k) => days.includes(k)) &&
    days.every((k) => TIME_SLOTS.every((s) => (slots[k] ?? []).includes(s)))
  );
}

/** "Gone by 21, 22 · Sat & Sun" tray text from 15a. `allDays` is the
    current urgency's range — day keys alone carry no month, so the
    range is what resolves them. */
export function trayText(
  days: string[],
  lang: Lang = "en",
  allDays: PickupDay[],
): string {
  if (days.length === 0)
    return lang === "pt" ? "Escolhe um dia" : "Pick a day";
  const picked = allDays.filter((d) => days.includes(d.key));
  const numbers = picked.map((d) => d.label.split(" ")[1]).join(", ");
  const weekdays = [...new Set(picked.map((d) => weekdayShort(d.weekday, lang)))].join(" & ");
  return lang === "pt"
    ? `Sai até ${numbers} · ${weekdays}`
    : `Gone by ${numbers} · ${weekdays}`;
}

/** "This weekend · Sat 21, Sun 22" summary pill from 15a (93:7365). */
export function daysSummary(
  days: string[],
  lang: Lang = "en",
  allDays: PickupDay[],
): string {
  if (days.length === 0) return lang === "pt" ? "Ainda sem dias" : "No days yet";
  const picked = allDays.filter((d) => days.includes(d.key));
  const isWeekend =
    picked.length === 2 &&
    picked.some((d) => d.weekday === "Sat") &&
    picked.some((d) => d.weekday === "Sun");
  const labels = picked
    .map((d) => `${weekdayShort(d.weekday, lang)} ${d.label.split(" ")[1]}`)
    .join(", ");
  return isWeekend
    ? lang === "pt"
      ? `Este fim de semana · ${labels}`
      : `This weekend · ${labels}`
    : labels;
}

/** Merge contiguous slots, e.g. ["Lunch · 12–15", "Afternoon · 15–18"] → "12–18". */
function mergeSlotRanges(slots: string[]): string {
  const ranges = slots
    .map((s) => {
      const m = s.match(/(\d+)–(\d+)/);
      return m ? [Number(m[1]), Number(m[2])] : null;
    })
    .filter((r): r is [number, number] => r !== null)
    .sort((a, b) => a[0] - b[0]);
  if (ranges.length === 0) return "";
  const merged: [number, number][] = [ranges[0]];
  for (const [start, end] of ranges.slice(1)) {
    const last = merged[merged.length - 1];
    if (start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged.map(([s, e]) => `${s}–${e}`).join(", ");
}

/** "Sat 12–15, Sun 12–18" — the Pickup row on the preview / detail.
    With no days picked, the urgency itself ("No rush") is the
    pickup info. */
export function pickupSummary(draft: SellDraft, lang: Lang = "en"): string {
  const parts = pickupDaysForUrgency(draft.urgency)
    .filter((d) => draft.days.includes(d.key))
    .map((d) => {
      const ranges = mergeSlotRanges(draft.slots[d.key] ?? []);
      const weekday = weekdayShort(d.weekday, lang);
      return ranges ? `${weekday} ${ranges}` : weekday;
    });
  if (parts.length === 0) return urgencyLabel(draft.urgency, lang);
  return parts.join(", ");
}

/**
 * The pickup time chips for a published listing (Figma 3d/4d,
 * Lucas, 2026-12-11): one chip per (day, time slot) the seller
 * set — "Sat 21 · 9–12" — from the listing's structured pickup
 * (urgency window + picked days + slots). Days that have fallen
 * out of the current window (past days) do not show: they can no
 * longer be picked. A picked day with no time slots is one chip
 * for the whole day. No days set → no chips, and the chat falls
 * back to the text answer.
 */
export function pickupChipsForListing(
  listing: Listing,
  lang: Lang = "en",
): string[] {
  const days = listing.pickupDays ?? [];
  if (days.length === 0) return [];
  const window = pickupDaysForUrgency(listing.pickupUrgency ?? "");
  const chips: string[] = [];
  for (const day of window.filter((d) => days.includes(d.key))) {
    const dayLabel = `${weekdayShort(day.weekday, lang)} ${day.label.split(" ")[1]}`;
    const slots = listing.pickupSlots?.[day.key] ?? [];
    if (slots.length === 0) {
      chips.push(dayLabel);
      continue;
    }
    for (const slot of slots) {
      const range = slot.match(/(\d+)–(\d+)/);
      chips.push(
        range
          ? `${dayLabel} · ${range[1]}–${range[2]}`
          : `${dayLabel} · ${slotLabel(slot, lang)}`,
      );
    }
  }
  return chips;
}

/**
 * The listing's category back to a sell category: publish maps
 * draft → listing (Sideboards → Storage), edit maps it back.
 * "Armchair" is the listing form of the draft's "Armchairs".
 */
const LISTING_TO_DRAFT_CATEGORY: Record<string, string> = {
  Storage: "Storage",
  Desks: "Desks",
  Beds: "Beds",
  Armchair: "Armchairs",
  Tables: "Tables",
  Chairs: "Chairs",
  Lighting: "Lighting",
};

/**
 * A published listing back into a sell draft, so editing reopens
 * the fields exactly as the seller left them (Lucas, 2026-12-11).
 * Dimensions come back from the "85 × 120 × 45 cm" string; the
 * price/minimum from cents; the pickup from the structured fields
 * the listing carries since this change. Picked days that fell out
 * of the urgency window (a past week) are dropped with their slots
 * — the seller re-picks them in step 4. Listings published before
 * the structured fields existed start the pickup empty, and the
 * save keeps their original pickup summary when nothing new is
 * picked (see /publicar's edit save).
 */
export function draftFromListing(l: Listing): SellDraft {
  const dims = l.dimensions?.match(/(\d+)\s*×\s*(\d+)\s*×\s*(\d+)/);
  const urgency = l.pickupUrgency ?? "";
  const windowDays = new Set(
    pickupDaysForUrgency(urgency).map((d) => d.key),
  );
  const days = (l.pickupDays ?? []).filter((d) => windowDays.has(d));
  const slots = Object.fromEntries(
    Object.entries(l.pickupSlots ?? {}).filter(([d]) => days.includes(d)),
  );
  return {
    ...DEFAULT_DRAFT,
    title: l.title,
    description: l.description,
    category: LISTING_TO_DRAFT_CATEGORY[l.category] ?? "Storage",
    material: l.material ?? "",
    condition: SELL_CONDITIONS.includes(l.condition)
      ? l.condition
      : "Good",
    heightCm: dims ? Number(dims[1]) : 0,
    widthCm: dims ? Number(dims[2]) : 0,
    depthCm: dims ? Number(dims[3]) : 0,
    brand: l.brand ?? "",
    weightKg: l.weightKg ?? 0,
    price: Math.round(l.priceCents / 100),
    lowest: Math.round((l.minPriceCents ?? 0) / 100),
    comps: [],
    handleOffers: l.handleOffers ?? true,
    stable: l.stable ?? false,
    smokeFree: l.smokeFree ?? false,
    petFree: l.petFree ?? false,
    urgency,
    days,
    slots,
    highlights: [],
  };
}

/** Downscale an uploaded image to a data URL (max 1024px,
 * JPEG 0.8 — kept small because local listings embed the
 * data URLs in localStorage until the Supabase sync swaps
 * them for hosted URLs; Lucas, 2026-12-12 quota crash). */
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that photo."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not read that photo."));
      img.onload = () => {
        const max = 1024;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
