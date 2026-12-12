/**
 * Boxie conversation log — phase 2.
 *
 * Every Boxie reply is recorded so the seller (and Lucas, while
 * testing) can see what Boxie said, on which listing, and whether
 * the reply came from the language model or from the phase-1 rules
 * fallback. Prototype storage only: localStorage in this browser,
 * capped at 200 entries. The real product needs a server-side log
 * (database), because this log lives only on the device that ran
 * the chat.
 */

import { accountKey } from "@/lib/account-storage";

export interface BoxieLogEntry {
  at: string;
  listingId?: string | null;
  message: string;
  reply: string;
  source: "model" | "rules";
  action: string;
}

/** Legacy shared key (before 2026-12-10). The log is per account
 * now, like the rest of the local data (Lucas, 2026-12-10). */
export const BOXIE_LOG_KEY = "stoops:boxie-log";
const MAX_ENTRIES = 200;

export function logBoxie(entry: BoxieLogEntry, userId: string | null): void {
  try {
    const key = accountKey(userId, "boxie-log");
    const raw = window.localStorage.getItem(key);
    const entries: BoxieLogEntry[] = raw ? JSON.parse(raw) : [];
    entries.push(entry);
    window.localStorage.setItem(
      key,
      JSON.stringify(entries.slice(-MAX_ENTRIES)),
    );
  } catch {
    // Logging must never break the chat.
  }
}

export function readBoxieLog(userId: string | null): BoxieLogEntry[] {
  try {
    const raw = window.localStorage.getItem(accountKey(userId, "boxie-log"));
    return raw ? (JSON.parse(raw) as BoxieLogEntry[]) : [];
  } catch {
    return [];
  }
}
