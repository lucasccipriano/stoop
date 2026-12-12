import type { SellDraft } from "@/lib/sell-draft";

/**
 * Donate flow (Figma "K · Doar", section 114:11802 — "5. Doar").
 * Covers MoSCoW 1.9 (Should): the municipal collection is the last
 * option, because in Lisbon everything it collects is destroyed.
 * Before that, Boxie suggests destinations that allow reuse.
 */

export type DonateDestination = "neighbour" | "charity" | "city";

/** Lisbon's bulky-item (monos) collection booking — "Na Minha Rua
    LX", the Câmara Municipal de Lisboa portal. Free for individuals,
    by appointment (also by phone: 800 910 211). Verified 2026-12-10
    from lisboa.pt and junta pages. */
export const CITY_COLLECTION_URL = "https://naminharualx.cm-lisboa.pt/";

/** Charity shops and institutions that take furniture (Figma K4).
    Names, distances and services are Figma's; the list is
    illustrative until a real directory exists. */
export interface CharityShop {
  id: string;
  name: string;
  distanceKm: number;
  /** "accepts armchairs · pick-up available" / "drop-off only". */
  noteKey: "donate.shopPickup" | "donate.shopDropoff";
  pickup: boolean;
}

export const CHARITY_SHOPS: CharityShop[] = [
  {
    id: "loja-arroios",
    name: "Loja Solidária Arroios",
    distanceKm: 1.2,
    noteKey: "donate.shopPickup",
    pickup: true,
  },
  {
    id: "caritas",
    name: "Cáritas Lisboa",
    distanceKm: 2.0,
    noteKey: "donate.shopDropoff",
    pickup: false,
  },
];

export interface DonateRecommendation {
  recommended: DonateDestination;
  /** People nearby looking for this kind of item (Figma K2: "9
      people nearby are looking for armchairs"). No demand data
      exists yet, so this is a stable pseudo-count from the
      category (3–12). */
  nearbyLooking: number;
}

/** Plural item words for the recommendation message ("9 people
    nearby are looking for armchairs"), by draft category. */
export const CATEGORY_PLURAL: Record<string, { en: string; pt: string }> = {
  Sideboards: { en: "sideboards", pt: "aparadores" },
  Desks: { en: "desks", pt: "secretárias" },
  Beds: { en: "beds", pt: "camas" },
  Armchairs: { en: "armchairs", pt: "poltronas" },
  Tables: { en: "tables", pt: "mesas" },
  Chairs: { en: "chairs", pt: "cadeiras" },
  Storage: { en: "storage pieces", pt: "móveis de arrumação" },
  Lighting: { en: "lamps", pt: "candeeiros" },
};

export function categoryPlural(category: string, lang: "en" | "pt"): string {
  return CATEGORY_PLURAL[category]?.[lang] ?? (lang === "pt" ? "móveis" : "furniture");
}

function hashCount(seed: string, min: number, max: number): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return min + (h % (max - min + 1));
}

/**
 * Boxie recommends the destination by condition and local demand
 * (Figma K · Doar): good shape → a neighbour is fastest; fair →
 * a charity shop can take it; needs repair → the city collection
 * is the only option left, flagged as the last one because
 * nothing collected is reused.
 */
export function recommendDestination(draft: SellDraft): DonateRecommendation {
  const nearbyLooking = hashCount(draft.category || "furniture", 3, 12);
  if (draft.condition === "Needs repair") {
    return { recommended: "city", nearbyLooking };
  }
  if (draft.condition === "Fair" || draft.condition === "Acceptable") {
    return { recommended: "charity", nearbyLooking };
  }
  return { recommended: "neighbour", nearbyLooking };
}

/** The coming Sunday, for the "Gone by Sun" chip (Figma K3). */
export function nextSunday(from = new Date()): Date {
  const d = new Date(from);
  const add = (7 - d.getDay()) % 7 || 7;
  d.setDate(d.getDate() + add);
  return d;
}

/**
 * Handoff of the photos attached in the Boxie chat (Lucas,
 * 2026-12-10): the give flow shows the attach component in
 * /boxie after Boxie's reply, instead of jumping to /doar's K1
 * chat — so the photos travel with the user to /doar, which
 * starts at the destination step (analysing) instead of the
 * K1 chat screen. A module-level handoff (not storage): it
 * lives only for the client-side navigation, and a reload or
 * a direct visit to /doar simply shows K1 as before.
 */
let pendingDonatePhotos: string[] | null = null;

export function setPendingDonatePhotos(photos: string[]): void {
  pendingDonatePhotos = photos;
}

/** Non-consuming read, for the state initialisers in /doar. */
export function peekPendingDonatePhotos(): string[] | null {
  return pendingDonatePhotos;
}

/** Consuming read — clears the handoff once /doar has it. */
export function takePendingDonatePhotos(): string[] | null {
  const photos = pendingDonatePhotos;
  pendingDonatePhotos = null;
  return photos;
}
