/**
 * Boxie conversation thread — kept across visits (Lucas, 2026-12-10).
 *
 * The thread used to live only in the page's state, so leaving the
 * chat to open a listing and coming back remounted an empty chat:
 * the welcome screen came back and the conversation was gone.
 * Now the thread is saved per account (localStorage, like the
 * Boxie log) and restored on mount, so back returns to the
 * conversation. Only listing ids are stored for the result cards
 * — the listings themselves are re-resolved against the current
 * catalogue at render time, so a card appears once its listing
 * (local or Supabase) has loaded, and never carries a photo's
 * data URL into storage.
 */

import { accountKey } from "@/lib/account-storage";
import type { SearchFilters } from "@/lib/boxie-find";

export type SavedBoxieMsg = {
  id: string;
  role: "user" | "boxie";
  text: string;
  /** Ids of the listings the finder matched for this reply. */
  resultIds?: string[];
  /** True when the results are the closest matches, not exact ones. */
  relaxed?: boolean;
};

export type SavedBoxieThread = {
  messages: SavedBoxieMsg[];
  findMode: boolean;
  /** Last merged search filters, so refinements keep working. */
  filters: SearchFilters | null;
  sellCta: boolean;
  /** The give photo attach is showing (Lucas, 2026-12-10):
      the photos themselves are not stored (no data URLs in
      the thread) — on return the attach shows empty and the
      user adds the photos again. */
  givePhotos?: boolean;
};

const MAX_MESSAGES = 100;

export function saveBoxieThread(
  userId: string | null,
  thread: SavedBoxieThread,
): void {
  try {
    window.localStorage.setItem(
      accountKey(userId, "boxie-thread"),
      JSON.stringify({
        ...thread,
        messages: thread.messages.slice(-MAX_MESSAGES),
      }),
    );
  } catch {
    // Saving must never break the chat.
  }
}

export function readBoxieThread(
  userId: string | null,
): SavedBoxieThread | null {
  try {
    const raw = window.localStorage.getItem(accountKey(userId, "boxie-thread"));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedBoxieThread;
    if (!parsed || !Array.isArray(parsed.messages)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearBoxieThread(userId: string | null): void {
  try {
    window.localStorage.removeItem(accountKey(userId, "boxie-thread"));
  } catch {
    // Clearing must never break the chat.
  }
}
