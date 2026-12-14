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

/** Charity shops and institutions that take furniture — a REAL
    directory (Lucas, 2026-12-12: he asked for researched nearby
    places instead of the two Figma placeholders). Every entry
    was verified on 2026-12-12 against the organisation's own
    site or listing: it accepts used furniture in good
    condition, and `pickup` is true only where the organisation
    itself offers collection (REMAR collects, evaluated per
    request; Betel collects free; the Banco de Bens Doados
    collects or takes delivery at its Alcântara warehouse —
    donors are asked to phone first). Checked and left out:
    the AMI Porta Amiga centres (Olaias and Chelas are closer,
    but their official ReuseMap listings take clothes and
    books, not furniture) and Cáritas Lisboa (its address is a
    head office, not a drop-off point). Distances are
    straight-line; `distanceKm` is the fallback from Lisbon
    centre, and charityShopsNear() recomputes it from the
    donor's location. */
export interface CharityShop {
  id: string;
  name: string;
  distanceKm: number;
  /** "accepts armchairs · pick-up available" / "drop-off only". */
  noteKey: "donate.shopPickup" | "donate.shopDropoff";
  pickup: boolean;
  latitude: number;
  longitude: number;
  address: string;
  phone: string;
  website: string;
}

export const CHARITY_SHOPS: CharityShop[] = [
  {
    id: "banco-bens-doados",
    name: "Banco de Bens Doados",
    distanceKm: 3.3,
    noteKey: "donate.shopPickup",
    pickup: true,
    latitude: 38.7116,
    longitude: -9.17528,
    address:
      "Av. de Ceuta, Bairro da Quinta do Cabrinha — Armazém, 1300-906 Lisboa",
    phone: "+351213600500",
    website: "http://www.bancodebensdoados.pt/",
  },
  {
    id: "espaco-bem",
    name: "Espaço do B.E.M. — Marvila",
    distanceKm: 3.5,
    noteKey: "donate.shopDropoff",
    pickup: false,
    latitude: 38.74629,
    longitude: -9.11338,
    address: "Av. João Paulo II 562, 1950-154 Lisboa",
    phone: "+351966340638",
    website: "https://acras.pt/espaco-do-b-e-m/",
  },
  {
    id: "remar-benfica",
    name: "Remar — Loja Solidária",
    distanceKm: 6.1,
    noteKey: "donate.shopPickup",
    pickup: true,
    latitude: 38.74515,
    longitude: -9.20367,
    address: "R. da Venezuela 69 e 69 A, 1500-619 Lisboa",
    phone: "+351217155593",
    website: "http://www.partilhaconstante.org/",
  },
  {
    id: "betel",
    name: "Associação Betel",
    distanceKm: 8.7,
    noteKey: "donate.shopPickup",
    pickup: true,
    latitude: 38.66119,
    longitude: -9.07635,
    address: "R. José Magro 6A, 2830-350 Barreiro",
    phone: "+351212070525",
    website: "https://betelportugal.org/",
  },
];

function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** The directory ordered by distance from the donor, when
    their location is known (the same profile coordinates the
    step's map uses); the stored Lisbon-centre order otherwise. */
export function charityShopsNear(
  latitude: number | null | undefined,
  longitude: number | null | undefined,
): CharityShop[] {
  if (latitude == null || longitude == null) return CHARITY_SHOPS;
  return CHARITY_SHOPS.map((shop) => ({
    ...shop,
    distanceKm: haversineKm(latitude, longitude, shop.latitude, shop.longitude),
  })).sort((a, b) => a.distanceKm - b.distanceKm);
}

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
