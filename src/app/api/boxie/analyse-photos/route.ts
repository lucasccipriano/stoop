import fs from "node:fs";
import { NextResponse } from "next/server";
import { callChatModel } from "@/lib/boxie-model";
import { parsePhotoAnalysis } from "@/lib/photo-analysis";

/**
 * Boxie photo analysis — POST /api/boxie/analyse-photos
 * { photos: string[] (data URLs, 1–5), intent?: string }
 * → { analysis: PhotoAnalysis | null, source: "model" | "fallback",
 *     notFurniture?: true }
 *
 * Used by the sell flow's Analysing step (7a). The model reads the
 * photos and proposes title, description, category, material,
 * condition, brand (only if visible) and rough estimated dimensions.
 * It never sets a price — see src/lib/photo-analysis.ts.
 *
 * With no BOXIE_API_KEY, or when the model call fails / returns
 * unusable JSON, the route answers `source: "fallback"` with
 * `analysis: null` and the client keeps the default draft, so
 * publishing never blocks on the model. The key is only read on
 * the server, via the shared helper in src/lib/boxie-model.ts.
 * Free MVP provider: Gemini (see .env.example).
 *
 * When the model DID read the photos and found no furniture in
 * any of them, the answer is `source: "model"` with
 * `notFurniture: true` instead of the fallback — the client
 * tells the seller it could not identify a piece of furniture
 * and sends them back to attach another photo (Lucas,
 * 2026-12-10), rather than silently reviewing the example
 * draft of a sideboard they do not have.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_PHOTOS = 5;
const MAX_DATA_URL_CHARS = 2_000_000; // ~1.5 MB per photo
const DATA_URL_RE = /^data:image\/(jpeg|png|webp);base64,/;

/**
 * Kill switch (Lucas, 2026-12-10): photo recognition was OFF for
 * a while to save model tokens — one 3-photo analysis uses ~7k
 * tokens against Groq's ~8k/min free budget. While false the
 * route answers the fallback immediately without calling the
 * model, so the flow reviews the example draft (the same fallback
 * as a failed analysis) and the price suggestion still runs.
 * Re-enabled 2026-12-11 (Lucas: "Ative a api para identificar
 * imagem"). Set to false to disable recognition again.
 */
const PHOTO_ANALYSIS_ENABLED = true;

const ANALYSIS_PROMPT = [
  "You are Boxie, the AI assistant of Stoops, a furniture-only second-hand marketplace in Lisbon.",
  "Analyse the photos of a second-hand furniture item a seller wants to list. The seller will review and correct everything before publishing.",
  "Return ONLY a JSON object, no other text, with exactly these fields:",
  '{ "title": "short listing title, max 60 chars, English, no price",',
  '  "description": "1-2 sentences, mention visible wear or defects and what is not visible, no empty adjectives like \'beautiful\' or \'unmissable\'",',
  '  "category": "one of: Sideboards, Desks, Beds, Armchairs, Tables, Chairs, Storage, Lighting",',
  '  "material": "best guess, e.g. Painted pine, or empty string if unclear",',
  '  "condition": "one of: New with tags, New, Very good, Good, Fair, Needs repair",',
  '  "brand": "only if a logo or brand is clearly visible, otherwise empty string",',
  '  "heightCm": 85, "widthCm": 120, "depthCm": 45,',
  '  "dimensionsEstimated": true,',
  '  "highlights": ["up to 4 short labels for chips over the photo, e.g. 2 doors · 2 drawers, Sage green, Brass, Small chip on top"],',
  '  "isFurniture": true }',
  "Dimensions are rough estimates for a typical piece of this type — you cannot measure from a photo, so never present them as measured. If none of the photos shows a piece of furniture, set isFurniture to false and still return the JSON with your best guesses. If at least one photo shows furniture, analyse that one and set isFurniture to true.",
  "Never invent a price, a brand you cannot see, or damage you cannot see.",
].join("\n");

function stripJsonFence(text: string): string {
  return text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

export async function POST(req: Request) {
  let body: { photos?: unknown; intent?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const photos = body.photos;
  if (
    !Array.isArray(photos) ||
    photos.length === 0 ||
    photos.length > MAX_PHOTOS ||
    photos.some(
      (p) =>
        typeof p !== "string" ||
        p.length > MAX_DATA_URL_CHARS ||
        !DATA_URL_RE.test(p),
    )
  ) {
    return NextResponse.json(
      { error: "1–5 photos are required, as image data URLs" },
      { status: 400 },
    );
  }
  const intent =
    typeof body.intent === "string" ? body.intent.trim().slice(0, 500) : "";

  if (!PHOTO_ANALYSIS_ENABLED) {
    // When disabled (Lucas, 2026-12-10): answer the fallback
    // without calling the model, so no tokens are spent on photos.
    console.log("[boxie] analyse-photos: disabled (kill switch), fallback");
    return NextResponse.json({ analysis: null, source: "fallback" });
  }

  // Only the first 3 photos go to the model: enough for the
  // analysis (whole item, back, marks) and within every
  // provider's per-request image limit — Groq, for example,
  // allows at most 3 images per request.

  if (!process.env.BOXIE_API_KEY) {
    // Debug only: never log the key itself. This tells us whether
    // the server is running from the project folder and whether
    // .env.local is there at all.
    console.log(
      `[boxie] analyse-photos: no key, fallback (cwd=${process.cwd()}, .env.local exists=${fs.existsSync(".env.local")}, .env exists=${fs.existsSync(".env")})`,
    );
    return NextResponse.json({ analysis: null, source: "fallback" });
  }

  const { text: modelText, rateLimited } = await callChatModel(
    [
      { role: "system", content: ANALYSIS_PROMPT },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: intent
              ? `The seller said: "${intent}". Analyse the photos.`
              : "Analyse the photos.",
          },
          ...photos.slice(0, 3).map((p) => ({
            type: "image_url" as const,
            image_url: { url: p as string },
          })),
        ],
      },
    ],
    { maxTokens: 600, temperature: 0.2, timeoutMs: 30000 },
  );
  if (!modelText) {
    if (rateLimited) {
      // The provider's per-minute budget is spent (Groq free
      // tier: ~8k tokens/min, one 3-photo analysis uses ~7k).
      // Answer 429 so the client waits for the window to reset
      // and tries again, instead of falling back to the blank
      // form (Lucas, 2026-12-10).
      console.warn("[boxie] analyse-photos: rate-limited (429)");
      return NextResponse.json(
        { analysis: null, source: "fallback", error: "rate-limited" },
        { status: 429 },
      );
    }
    console.warn("[boxie] analyse-photos: model call failed, fallback");
    return NextResponse.json({ analysis: null, source: "fallback" });
  }
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(stripJsonFence(modelText));
  } catch {
    console.warn("[boxie] analyse-photos: model reply was not JSON");
  }
  const analysis = parsePhotoAnalysis(parsed);
  if (!analysis) {
    console.warn("[boxie] analyse-photos: invalid analysis, fallback");
    return NextResponse.json({ analysis: null, source: "fallback" });
  }
  if (!analysis.isFurniture) {
    // The model read the photos and found no furniture in any
    // of them: a distinct signal, not the generic fallback —
    // the client sends the seller back to attach another photo
    // instead of reviewing the example draft (Lucas, 2026-12-10).
    console.warn("[boxie] analyse-photos: no furniture in photos");
    return NextResponse.json({
      analysis: null,
      source: "model",
      notFurniture: true,
    });
  }
  console.log(`[boxie] analyse-photos: model title="${analysis.title}"`);
  return NextResponse.json({ analysis, source: "model" });
}
