/**
 * Shared OpenAI-compatible Chat Completions call, used by the Boxie
 * server routes (/api/boxie for chat, /api/boxie/analyse-photos for
 * photo analysis).
 *
 * Provider is configured in .env.local (never in chat, never in
 * client code):
 *   BOXIE_API_KEY=...        # required to use the model
 *   BOXIE_MODEL=...          # optional, see resolveModel below
 *   BOXIE_API_BASE_URL=...   # optional, default https://api.openai.com/v1
 *
 * Free MVP: Gemini (Google AI Studio, no card) is OpenAI-compatible
 * at https://generativelanguage.googleapis.com/v1beta/openai/ with
 * model gemini-3.8-flash. If the base URL is Gemini's and no model
 * (or the OpenAI default) was set, the Gemini model is used, so
 * switching providers is just the base URL + the key.
 *
 * Returns the model's text plus whether the provider rate-limited
 * the call, or null text when there is no key, the request fails,
 * or the response has no text. Callers fall back to the rules/mock
 * reply — a failed model call must never break the flow — except
 * a rate limit, which the caller may retry later, once the
 * provider's per-minute budget resets. The key is only read here,
 * on the server.
 */

export interface ChatModelResult {
  /** The model's text, or null when there is no key, the request
      failed, or the response has no text. */
  text: string | null;
  /** True when the provider answered 429 (rate-limited) on the
      last attempt — retrying right away would fail again, but
      retrying after the minute budget resets should work. */
  rateLimited: boolean;
}

export type ChatContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string | ChatContentPart[];
}

export function resolveModel(): { base: string; model: string } {
  const base = (process.env.BOXIE_API_BASE_URL ??
    "https://api.openai.com/v1").replace(/\/$/, "");
  const isGemini = base.includes("generativelanguage.googleapis.com");
  const configured = process.env.BOXIE_MODEL;
  const model =
    configured && !(isGemini && configured === "gpt-4o-mini")
      ? configured
      : isGemini
        ? "gemini-3.8-flash"
        : "gpt-4o-mini";
  return { base, model };
}

export async function callChatModel(
  messages: ChatMessage[],
  opts: { maxTokens: number; temperature: number; timeoutMs: number },
): Promise<ChatModelResult> {
  const apiKey = process.env.BOXIE_API_KEY;
  if (!apiKey) return { text: null, rateLimited: false };
  const { base, model } = resolveModel();
  // Free tiers (Gemini especially) often answer 503 "model
  // overloaded" or 429 on the first try: retry once after a short
  // pause instead of falling back to the mock straight away.
  // A 429 is remembered in the result — the caller's per-minute
  // budget is spent, so an immediate retry would fail again, but
  // one after the window resets should work.
  let rateLimited = false;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), opts.timeoutMs);
    try {
      const res = await fetch(`${base}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: opts.temperature,
          max_tokens: opts.maxTokens,
          messages,
        }),
        signal: controller.signal,
      });
      if (!res.ok) {
        console.error("[boxie] model request failed", res.status);
        if (res.status === 429) rateLimited = true;
        if ((res.status === 429 || res.status === 503) && attempt === 1) {
          await new Promise((r) => setTimeout(r, 2000));
          continue;
        }
        return { text: null, rateLimited };
      }
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: unknown } }>;
        usage?: {
          prompt_tokens?: number;
          completion_tokens?: number;
          total_tokens?: number;
        };
      };
      // Token usage (Lucas, 2026-12-11): the provider reports
      // how many tokens the call spent, so the terminal shows
      // the exact count instead of only a 429 when the minute
      // budget is gone — one 3-photo analysis uses ~7k of
      // Groq's ~8k/min free budget.
      if (data.usage && typeof data.usage.total_tokens === "number") {
        console.log(
          `[boxie] model usage: ${data.usage.total_tokens} tokens ` +
            `(prompt ${data.usage.prompt_tokens ?? "?"} + ` +
            `completion ${data.usage.completion_tokens ?? "?"})`,
        );
      }
      const content = data.choices?.[0]?.message?.content;
      return {
        text:
          typeof content === "string" && content.trim() !== ""
            ? content.trim()
            : null,
        rateLimited: false,
      };
    } catch (err) {
      console.error("[boxie] model request error", err);
      return { text: null, rateLimited };
    } finally {
      clearTimeout(timeout);
    }
  }
  return { text: null, rateLimited };
}
