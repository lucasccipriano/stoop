import type { SellDraft } from "@/lib/sell-draft";
import type { SellPatch } from "@/lib/sell-patch";
import type { Lang } from "@/lib/i18n";

/**
 * Client for POST /api/boxie/sell-assistant — the assistant
 * inside the publish flow. Never throws: a failed call returns
 * null and the caller falls back to the canned line.
 */
export interface SellAssistantResult {
  reply: string;
  patch: SellPatch | null;
  intent: "greet" | "sell" | "find" | "give" | "other";
  source: "model" | "rules";
}

export type SellAssistantHistory = {
  role: "user" | "assistant";
  content: string;
}[];

export type SellIntent = SellAssistantResult["intent"];

export async function askSellAssistant(
  message: string,
  draft: SellDraft,
  history?: SellAssistantHistory,
  lang: Lang = "en",
  intent?: SellIntent,
  signal?: AbortSignal,
): Promise<SellAssistantResult | null> {
  try {
    const res = await fetch("/api/boxie/sell-assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        draft,
        history: history ?? [],
        lang,
        // A picker tap already knows its intent ("Vender algo" is
        // sell) — the server uses it instead of classifying the
        // text, so a tap can never come back as a greeting.
        ...(intent ? { intent } : {}),
      }),
      signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<SellAssistantResult>;
    if (typeof data.reply !== "string" || data.reply.length === 0) {
      return null;
    }
    return {
      reply: data.reply,
      patch:
        data.patch && typeof data.patch === "object" ? data.patch : null,
      intent:
        data.intent === "greet" ||
        data.intent === "find" ||
        data.intent === "give" ||
        data.intent === "other"
          ? data.intent
          : "sell",
      source: data.source === "model" ? "model" : "rules",
    };
  } catch {
    return null;
  }
}
