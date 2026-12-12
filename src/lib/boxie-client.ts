"use client";

import { replyForBoxie, replyForListing, type BoxieReply } from "@/lib/boxie";
import { getListingById } from "@/data/listings";
import { logBoxie } from "@/lib/boxie-log";
import type { Lang } from "@/lib/i18n";

/**
 * Ask Boxie through the server route (phase 2, /api/boxie).
 *
 * The route answers with the language model when a key is
 * configured, and with the phase-1 rules reply otherwise. If the
 * route is unreachable or fails, this falls back to the local
 * rules reply, so the chat always works — it just says so in the
 * returned `source`.
 */
export interface BoxieAnswer extends BoxieReply {
  source: "model" | "rules";
}

export async function askBoxie(
  message: string,
  listingId?: string | null,
  lang: Lang = "en",
  userId: string | null = null,
): Promise<BoxieAnswer> {
  const listing = listingId ? getListingById(listingId) : undefined;
  const fallback = (): BoxieAnswer => {
    const local = listing
      ? replyForListing(message, listing, lang)
      : replyForBoxie(message, lang);
    const answer: BoxieAnswer = { ...local, source: "rules" };
    logBoxie(
      {
        at: new Date().toISOString(),
        listingId: listingId ?? null,
        message,
        reply: answer.text,
        source: "rules",
        action: answer.action,
      },
      userId,
    );
    return answer;
  };

  try {
    const res = await fetch("/api/boxie", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, listingId: listingId ?? null, lang }),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) return fallback();
    const data = (await res.json()) as {
      text?: unknown;
      action?: unknown;
      source?: unknown;
    };
    if (typeof data.text !== "string" || data.text.trim() === "") {
      return fallback();
    }
    const answer: BoxieAnswer = {
      text: data.text,
      action:
        data.action === "sell" ||
        data.action === "pickup" ||
        data.action === "escalate"
          ? data.action
          : "none",
      source: data.source === "model" ? "model" : "rules",
    };
    logBoxie(
      {
        at: new Date().toISOString(),
        listingId: listingId ?? null,
        message,
        reply: answer.text,
        source: answer.source,
        action: answer.action,
      },
      userId,
    );
    return answer;
  } catch {
    return fallback();
  }
}
