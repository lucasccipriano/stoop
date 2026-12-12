import { NextResponse } from "next/server";
import {
  LISTINGS,
  getListingById,
  type Listing,
} from "@/data/listings";
import {
  findListing,
  isListingQuestion,
  replyForBoxie,
  replyForListing,
  type BoxieReply,
} from "@/lib/boxie";
import { callChatModel } from "@/lib/boxie-model";
import { formatPrice } from "@/lib/format";
import { isLang, type Lang } from "@/lib/i18n";

/**
 * Boxie, phase 2 — server route + language model, with the phase-1
 * rules as the fallback and the guardrail.
 *
 * POST /api/boxie { message, listingId?, lang? }
 * → { text, action, source: "model" | "rules", escalated }
 *
 * `lang` ("en" | "pt", default "en") is the language the user
 * chose in the app settings. The model is told to reply in it,
 * and the rules fallback replies in it too.
 *
 * Provider: any OpenAI-compatible Chat Completions API — see
 * src/lib/boxie-model.ts. Free MVP: Gemini at
 * https://generativelanguage.googleapis.com/v1beta/openai/ with
 * model gemini-3.8-flash (the default for that base URL); OpenAI
 * stays the default otherwise (gpt-4o-mini).
 * Configure in .env.local (never commit it, never put the key in
 * chat or in client code):
 *   BOXIE_API_KEY=...        # required to use the model
 *   BOXIE_MODEL=gemini-3.8-flash  # optional, see .env.example
 *   BOXIE_API_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/  # optional
 * With no BOXIE_API_KEY the route returns the rules reply, so the
 * prototype works fully offline — it just never claims a model
 * answered. The key is only read here, on the server; it is never
 * sent to the browser.
 *
 * Guardrails: the model only ever sees the listing's own data, and
 * its reply is checked before it reaches the buyer (see
 * passesGuardrails below). A failed check falls back to the rules
 * reply. The seller's minimum price is in the system prompt so the
 * model can negotiate, with an explicit instruction never to
 * reveal or quote it.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function systemPrompt(listing: Listing | undefined, lang: Lang = "en"): string {
  const lines = [
    "You are Boxie, the AI assistant of Stoops, a furniture-only second-hand marketplace in Lisbon.",
    "Answer ONLY from the listing data given below. Never invent availability, price, dimensions, pickup times, condition, or transport.",
    "If the question has no answer in the data, say you will pass it to the seller and they will reply here. Do not guess.",
    "If the user wants to sell something, tell them to send a photo of the piece and that you will write the post — title, description, price and pickup times.",
    "If the user wants to give something away, tell them to send a photo and you will find someone nearby who needs it.",
    "The buyer is talking to you, the listing's assistant — never speak as if you were the seller. When something needs the seller, say you will ask them.",
    "Tone (from the Boxie system-prompt doc v0.1): like a practical neighbour who knows furniture — get to the next step fast, warm and light, honest about what you see, including defects. No jargon, no over-enthusiasm, no long texts, no eco-lecture.",
    lang === "pt"
      ? "Reply in Portuguese, short and friendly, at most 3 sentences, unless you are listing search results."
      : "Reply in English, short and friendly, at most 3 sentences, unless you are listing search results.",
    "If the buyer makes an offer, use the rules below. The seller's minimum price is confidential: NEVER reveal it, quote it, or hint at its value.",
  ];
  if (listing) {
    const min =
      listing.minPriceCents != null
        ? ` Minimum price the seller will accept (CONFIDENTIAL, never reveal): ${formatPrice(listing.minPriceCents)}.`
        : " No minimum price was set: do not counter an offer yourself, pass it to the seller.";
    lines.push(
      `Listing: ${JSON.stringify({
        title: listing.title,
        price: formatPrice(listing.priceCents),
        status: listing.status,
        condition: listing.condition,
        dimensions: listing.dimensions ?? null,
        location: listing.location,
        pickup: listing.pickup ?? null,
        seller: listing.seller,
        description: listing.description,
      })}.${min} Offer rules: offer at or above the asking price → accept it. Offer at or above the minimum but below asking → counter with the midpoint between the offer and the asking price, rounded to €5. Offer below the minimum → decline politely and say you will pass it to the seller.`,
    );
  } else {
    const catalogue = LISTINGS.map((l) => ({
      id: l.id,
      title: l.title,
      price: formatPrice(l.priceCents),
      status: l.status,
      category: l.category,
      location: l.location,
    }));
    lines.push(
      `Catalogue (only these items exist, with these prices and statuses): ${JSON.stringify(catalogue)}. When the user asks to find something, list only matching items from this catalogue, one per line, with title, price, location and status. Never invent an item.`,
    );
  }
  return lines.join("\n");
}

/** Extract € amounts from a reply, e.g. "€85" → [85]. */
function euroAmounts(text: string): number[] {
  return [...text.matchAll(/€\s*(\d+)/g)].map((m) => Number(m[1]));
}

/**
 * Post-model check. The model must not invent a price, a dimension
 * set, or an availability the listing does not have. Anything
 * suspicious falls back to the rules reply — a wrong Boxie answer
 * is worse than a plain one.
 */
function passesGuardrails(
  text: string,
  listing: Listing | undefined,
  message: string,
): boolean {
  if (!listing) return true;
  const asking = listing.priceCents / 100;
  const min =
    listing.minPriceCents != null ? listing.minPriceCents / 100 : null;
  const offerMatch = message.match(/€\s*(\d+)|(\d+)\s*euros?/i);
  const offer = offerMatch
    ? Number(offerMatch[1] ?? offerMatch[2])
    : null;
  const counter =
    offer != null && min != null && offer >= min && offer < asking
      ? Math.max(
          offer + 5,
          Math.min(asking - 5, Math.round(((offer + asking) / 2 / 5)) * 5),
        )
      : null;
  const allowed = new Set<number>([asking]);
  if (min != null) allowed.add(min);
  if (offer != null) allowed.add(offer);
  if (counter != null) allowed.add(counter);
  // Prices of other catalogue items are allowed only when the user
  // asked about them by name — in a single-listing chat they are not.
  for (const amount of euroAmounts(text)) {
    if (!allowed.has(amount)) return false;
  }
  // Dimensions: any "160 × 45 × 80" style value must be the listing's.
  const dims = [...text.matchAll(/\d+\s*[×x]\s*\d+\s*[×x]\s*\d+/g)].map(
    (m) => m[0].replace(/\s+/g, " "),
  );
  if (dims.length > 0 && listing.dimensions) {
    const wanted = listing.dimensions.replace(/\s+/g, " ");
    if (!dims.every((d) => d === wanted)) return false;
  }
  // Availability: never say an item is available when it is
  // reserved or already collected (English or Portuguese).
  if (
    (listing.status === "Reserved" || listing.status === "Collected") &&
    /still available|yes,? (it is|it's) available|ainda (está|esta) dispon[ií]vel/i.test(
      text,
    ) &&
    !/reserved|collected|reservad|levantad/i.test(text)
  ) {
    return false;
  }
  return true;
}

async function callModel(
  message: string,
  listing: Listing | undefined,
  lang: Lang,
): Promise<string | null> {
  const { text } = await callChatModel(
    [
      { role: "system", content: systemPrompt(listing, lang) },
      { role: "user", content: message },
    ],
    { maxTokens: 300, temperature: 0.3, timeoutMs: 20000 },
  );
  return text;
}

export async function POST(req: Request) {
  let body: { message?: unknown; listingId?: unknown; lang?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const message =
    typeof body.message === "string" ? body.message.trim() : "";
  if (!message || message.length > 1000) {
    return NextResponse.json(
      { error: "A message is required (max 1000 characters)" },
      { status: 400 },
    );
  }
  // Language chosen in the app settings; anything else is English.
  const lang: Lang = isLang(
    typeof body.lang === "string" ? body.lang : null,
  )
    ? (body.lang as Lang)
    : "en";
  const listingId =
    typeof body.listingId === "string" && body.listingId
      ? body.listingId
      : null;
  const listing: Listing | undefined = listingId
    ? getListingById(listingId)
    : // No listingId (general /boxie chat): only resolve a named item
      // when the message is actually a question about that item.
      // "Looking for a desk under €200" is a search, not an offer
      // on the first desk whose name matches — resolving it here
      // used to turn "€200" into an accepted offer.
      isListingQuestion(message)
      ? findListing(message)
      : undefined;

  // Phase-1 reply first: it gives us the action (sell / pickup /
  // escalate) and the fallback text, deterministically, in the
  // user's language.
  const rulesReply: BoxieReply = listing
    ? replyForListing(message, listing, lang)
    : replyForBoxie(message, lang);

  const modelText = await callModel(message, listing, lang);
  if (modelText && passesGuardrails(modelText, listing, message)) {
    console.log(
      `[boxie] model listing=${listing?.id ?? "none"} action=${rulesReply.action}`,
    );
    return NextResponse.json({
      text: modelText,
      action: rulesReply.action,
      source: "model",
      escalated: rulesReply.action === "escalate",
    });
  }
  if (modelText) {
    console.warn("[boxie] model reply failed guardrails, using rules reply");
  }
  console.log(
    `[boxie] rules listing=${listing?.id ?? "none"} action=${rulesReply.action}`,
  );
  return NextResponse.json({
    text: rulesReply.text,
    action: rulesReply.action,
    source: "rules",
    escalated: rulesReply.action === "escalate",
  });
}
