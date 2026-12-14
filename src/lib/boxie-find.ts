import type { Listing } from "@/data/listings";
import { findListing, isListingQuestion } from "@/lib/boxie";
import type { Lang } from "@/lib/i18n";

/**
 * Find flow (the "Find something" picker in the Boxie chat): the
 * user says what they are looking for — the item plus attributes
 * like colour and price ("um sofá verde até 200€") — and Boxie
 * shows the matching listings as cards.
 *
 * Extraction is rules-based (EN+PT) so it works without a model
 * key, like the rest of Boxie's rules fallbacks. The model route
 * (/api/boxie) still answers listing questions in text; this
 * finder runs client-side, over the full catalogue (local +
 * Supabase + mocks) the page already has.
 */

export interface SearchFilters {
  category?: string;
  /** Canonical colour key, e.g. "green". */
  color?: string;
  maxPriceCents?: number;
  minPriceCents?: number;
  free?: boolean;
  condition?: string;
  keywords: string[];
  /** The words that name the item itself — what's left of
      `keywords` after removing the words the structured
      filters already captured (category/colour/condition
      vocabularies) and price fragments. An exact match must
      hit at least one of these in the listing's text when
      the list is non-empty (Lucas, 2026-12-12: "clothing
      rack" returned every cheap listing, because keyword
      scoring only sorted — it never filtered). */
  itemKeywords: string[];
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const CATEGORY_WORDS: Array<{ re: RegExp; category: string }> = [
  { re: /\b(secretaria|escrivaninha|desk)\b/, category: "Desks" },
  { re: /\b(sideboard|aparador)\b/, category: "Storage" },
  { re: /\b(armario|wardrobe|estante|shelf|comoda|dresser|arrumacao|storage|rack|cabideiro|charriot)\b/, category: "Storage" },
  { re: /\b(cama|bed)\b/, category: "Beds" },
  { re: /\b(poltrona|armchair)\b/, category: "Armchair" },
  { re: /\b(sofa)\b/, category: "Armchair" },
  { re: /\b(mesa|table)\b/, category: "Tables" },
  { re: /\b(cadeira|chair|pouf)\b/, category: "Chairs" },
  { re: /\b(candeeiro|lamp|lighting)\b/, category: "Lighting" },
];

/** Canonical colour → words that match it in a listing's text
    (title, description, material). Wood tones are colours to a
    buyer ("mesa de carvalho"), so they match the same way. */
const COLOR_WORDS: Array<{ key: string; terms: string[] }> = [
  { key: "green", terms: ["green", "verde", "sage", "salvia"] },
  { key: "white", terms: ["white", "branco"] },
  { key: "black", terms: ["black", "preto"] },
  { key: "brown", terms: ["brown", "castanho", "marrom", "marron"] },
  { key: "grey", terms: ["grey", "gray", "cinzento"] },
  { key: "beige", terms: ["beige", "bege"] },
  { key: "red", terms: ["red", "vermelho"] },
  { key: "yellow", terms: ["yellow", "amarelo"] },
  { key: "pink", terms: ["pink", "rosa"] },
  { key: "blue", terms: ["blue", "azul"] },
  { key: "orange", terms: ["orange", "laranja"] },
  { key: "purple", terms: ["purple", "roxo"] },
  { key: "oak", terms: ["oak", "carvalho"] },
  { key: "cherry", terms: ["cherry", "cerejeira"] },
  { key: "pine", terms: ["pine", "pinho"] },
  { key: "walnut", terms: ["walnut", "nogueira"] },
];

const CONDITION_WORDS: Array<{ re: RegExp; condition: string }> = [
  { re: /\b(como novo|like new)\b/, condition: "Like new" },
  { re: /\b(bom estado|good condition|em bom estado)\b/, condition: "Good" },
  { re: /\b(precisa de reparacao|needs repair|avariado)\b/, condition: "Needs repair" },
  { re: /\b(aceitavel|fair condition)\b/, condition: "Fair" },
];

const STOPWORDS = new Set([
  "um", "uma", "uns", "umas", "o", "a", "os", "as", "de", "do", "da", "dos", "das",
  "em", "no", "na", "nos", "nas", "por", "para", "com", "que", "quero", "queria",
  "estou", "procuro", "procurar", "encontrar", "preciso", "algo", "alguma", "algum",
  "the", "a", "an", "i", "am", "looking", "for", "find", "want", "need", "something",
  "please", "por", "favor", "ate", "mais", "menos", "como", "e", "ou", "so", "só",
]);

function parseEuros(text: string): number | null {
  const m = text.match(/(\d[\d\s.,]*)\s*(?:€|eur)/i) ?? text.match(/€\s*(\d[\d\s.,]*)/i);
  if (!m) return null;
  const n = Number(m[1].replace(/[.,\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Pull the item, colour and price out of a message (EN+PT). */
export function extractSearchFilters(text: string): SearchFilters {
  const t = norm(text);
  const f: SearchFilters = { keywords: [], itemKeywords: [] };

  f.category = CATEGORY_WORDS.find((c) => c.re.test(t))?.category;

  const color = COLOR_WORDS.find((c) =>
    c.terms.some((term) => new RegExp(`\\b${term}\\b`).test(t)),
  );
  if (color) f.color = color.key;

  f.condition = CONDITION_WORDS.find((c) => c.re.test(t))?.condition;

  if (/\b(gratis|gratuito|gratuita|de graca|a borla|borla|free|for free)\b/.test(t)) {
    f.free = true;
    f.maxPriceCents = 0;
  } else {
    const range = t.match(/(\d[\d\s.,]*)\s*(?:a|-|–|to)\s*(\d[\d\s.,]*)\s*(?:€|eur)?/);
    const maxM = t.match(/(?:ate|up to|under|below|less than|no maximo|maximo|max|menos de|abaixo de)\s*(?:€|eur)?\s*(\d[\d\s.,]*)/);
    const minM = t.match(/(?:mais de|acima de|over|above|more than|a partir de|pelo menos)\s*(?:€|eur)?\s*(\d[\d\s.,]*)/);
    if (range) {
      f.minPriceCents = Number(range[1].replace(/[.,\s]/g, "")) * 100;
      f.maxPriceCents = Number(range[2].replace(/[.,\s]/g, "")) * 100;
    } else if (maxM) {
      f.maxPriceCents = Number(maxM[1].replace(/[.,\s]/g, "")) * 100;
    } else if (minM) {
      f.minPriceCents = Number(minM[1].replace(/[.,\s]/g, "")) * 100;
    } else {
      const bare = parseEuros(t);
      if (bare != null) f.maxPriceCents = bare * 100;
    }
  }

  // Remaining content words, for scoring.
  f.keywords = t
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));

  // The item words: keywords the structured filters did NOT
  // already capture, minus price fragments. "clothing rack"
  // → ["clothing"] ("rack" is a Storage word); "sofá verde
  // até 200€" → [] (sofá = category, verde = colour, 200 =
  // price), so attribute-only searches keep working purely
  // on the structured filters.
  const explained = (w: string): boolean =>
    CATEGORY_WORDS.some((c) => c.re.test(w)) ||
    COLOR_WORDS.some((c) => c.terms.includes(w)) ||
    CONDITION_WORDS.some((c) => c.re.test(w));
  f.itemKeywords = f.keywords.filter(
    (w) => !/^\d+$/.test(w) && !explained(w),
  );

  return f;
}

export function hasSearchFilters(f: SearchFilters): boolean {
  return (
    f.category != null ||
    f.color != null ||
    f.maxPriceCents != null ||
    f.minPriceCents != null ||
    f.free === true ||
    f.condition != null ||
    f.keywords.length > 0
  );
}

/** A refinement keeps what the last search set and overrides only
    what the new message says ("só os verdes", "até 150€"). */
export function mergeFilters(prev: SearchFilters, next: SearchFilters): SearchFilters {
  return {
    category: next.category ?? prev.category,
    color: next.color ?? prev.color,
    maxPriceCents: next.maxPriceCents ?? prev.maxPriceCents,
    minPriceCents: next.minPriceCents ?? prev.minPriceCents,
    free: next.free ?? prev.free,
    condition: next.condition ?? prev.condition,
    keywords: next.keywords.length > 0 ? next.keywords : prev.keywords,
    itemKeywords:
      next.itemKeywords.length > 0 ? next.itemKeywords : prev.itemKeywords,
  };
}

function listingText(l: Listing): string {
  return norm(
    [l.title, l.description, l.material ?? "", l.brand ?? "", l.category].join(" "),
  );
}

function colorTerms(colorKey: string): string[] {
  return COLOR_WORDS.find((c) => c.key === colorKey)?.terms ?? [colorKey];
}

function matchesStrict(l: Listing, f: SearchFilters): boolean {
  if (f.category && l.category !== f.category) return false;
  if (f.color && !colorTerms(f.color).some((term) => new RegExp(`\\b${term}\\b`).test(listingText(l)))) {
    return false;
  }
  if (f.maxPriceCents != null && l.priceCents > f.maxPriceCents) return false;
  if (f.minPriceCents != null && l.priceCents < f.minPriceCents) return false;
  if (f.condition && l.condition !== f.condition) return false;
  return true;
}

function score(l: Listing, f: SearchFilters): number {
  const text = listingText(l);
  let s = 0;
  for (const kw of f.keywords) {
    if (new RegExp(`\\b${kw}`).test(text)) s += 1;
  }
  return s;
}

/** Hits on the item words only — the exact-match gate. */
function itemScore(l: Listing, f: SearchFilters): number {
  const text = listingText(l);
  let s = 0;
  for (const kw of f.itemKeywords) {
    if (new RegExp(`\\b${kw}`).test(text)) s += 1;
  }
  return s;
}

export interface FindResults {
  exact: Listing[];
  /** Same category, price/colour/condition relaxed. */
  relaxed: Listing[];
}

/**
 * Match the catalogue against the filters. Only listings that are
 * buyable right now — Reserved and Collected ones are not for sale
 * (same rule as the text search in boxie.ts). At most 6 exact
 * matches, then up to 3 closest ones when the strict pass is empty.
 */
export function findListings(
  listings: Listing[],
  f: SearchFilters,
  lang: Lang = "en",
): FindResults {
  void lang;
  // Buyable right now: everything except Reserved and Collected
  // ("Available again" is a listing that came back — same rule as
  // the text search in boxie.ts).
  const pool = listings.filter(
    (l) => l.status !== "Reserved" && l.status !== "Collected",
  );
  const exact = pool
    .filter((l) => matchesStrict(l, f))
    // When the user named an item ("clothing rack"), a
    // listing that matches none of those words is not a
    // result — before this gate, the strict checks were all
    // vacuous for such a query and every buyable listing
    // came back as an "exact" match, cheapest first.
    .filter((l) => f.itemKeywords.length === 0 || itemScore(l, f) > 0)
    .sort((a, b) => score(b, f) - score(a, f) || a.priceCents - b.priceCents)
    .slice(0, 6);
  if (exact.length > 0) return { exact, relaxed: [] };
  const relaxed = (f.category
    ? pool.filter((l) => l.category === f.category)
    : pool
  )
    .sort((a, b) => score(b, f) - score(a, f) || a.priceCents - b.priceCents)
    .slice(0, 3);
  return { exact: [], relaxed };
}

/** Is this message a search ("procuro um sofá verde até 200€")?
    A question about a named listing ("quanto custa a secretária?")
    is not a search — Boxie answers it from that listing. */
export function isSearchQuery(text: string): boolean {
  const t = text.toLowerCase();
  if (isListingQuestion(t) && findListing(text)) return false;
  return hasSearchFilters(extractSearchFilters(text));
}

/** Is this message a give/donate intent ("quero doar um móvel")? */
export function isGiveMessage(text: string): boolean {
  return /\b(give something away|give away|donate|doar|oferecer|quero oferecer|i want to give)\b/i.test(
    text,
  );
}

/** Is this message a sell intent ("quero vender o meu sofá")? A
    sell message is not a search — Boxie answers it with the jump
    to the photos step instead. */
export function isSellMessage(text: string): boolean {
  return /\b(sell|sell my|quero vender|vender|vendo|selling)\b/i.test(text);
}
