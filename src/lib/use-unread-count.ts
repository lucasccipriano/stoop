import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { countNewUnreadConversations } from "@/lib/messages-db";
import { getSupabase } from "@/lib/supabase";
import { accountKey } from "@/lib/account-storage";

/**
 * The bottom-nav chat badge (Lucas, 2026-12-11) — an
 * "unseen activity" indicator, not a raw unread counter:
 *
 * 1. The number counts CONVERSATIONS with unread messages,
 *    never the number of messages.
 * 2. It shows only until the user clicks the chat icon
 *    (visits /mensagens): the visit acknowledges everything
 *    currently unread, the badge clears, and it only comes
 *    back when a NEW message arrives.
 * 3. A conversation the user saw listed in the inbox does
 *    not count again — no accumulation — until a new message
 *    lands in it; a conversation read in the thread drops
 *    out on its own (its messages are read).
 *
 * The acknowledgement moment is the last inbox visit,
 * persisted per account (`stoops:chat-badge-seen:<id>`).
 * The count is the conversations with an unread message
 * created after that moment. Boxie's automatic replies
 * count as new activity for BOTH sides (Lucas, 2026-12-11):
 * they are stored under the seller's id, so without the
 * sender_role clause they would never notify the seller,
 * whose assistant Boxie is. Live arrivals are caught by a
 * Realtime subscription on the messages table (RLS only
 * delivers the user's own conversations); route changes and
 * tab returns refetch as a backstop. While the user is in
 * the chat area the badge reads 0.
 */
export function useUnreadCount(userId: string | null): number {
  const [state, setState] = useState<{ forId: string; n: number } | null>(
    null,
  );
  const pathname = usePathname();
  const inChat = pathname.startsWith("/mensagens");

  useEffect(() => {
    if (!userId) return;
    const key = accountKey(userId, "chat-badge-seen");
    // Visiting the chat acknowledges everything up to now.
    if (inChat) {
      try {
        localStorage.setItem(key, new Date().toISOString());
      } catch {
        // Storage unavailable — the badge just refetches.
      }
    }
    let since = "1970-01-01T00:00:00.000Z";
    try {
      since = localStorage.getItem(key) ?? since;
    } catch {
      // Keep the epoch: everything unread counts.
    }
    let cancelled = false;
    const load = () => {
      void countNewUnreadConversations(userId, since).then((n) => {
        if (!cancelled) setState({ forId: userId, n });
      });
    };
    load();
    function onVisible() {
      if (document.visibilityState === "visible") load();
    }
    document.addEventListener("visibilitychange", onVisible);
    // Live: any new message in one of the user's conversations
    // (RLS-scoped) refreshes the count.
    const supabase = getSupabase();
    const channel = supabase
      ?.channel(`nav-badge:${userId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        () => load(),
      )
      .subscribe();
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      if (supabase && channel) void supabase.removeChannel(channel);
      // Leaving the chat acknowledges everything that arrived
      // while the user was inside, too.
      if (inChat) {
        try {
          localStorage.setItem(key, new Date().toISOString());
        } catch {
          // Storage unavailable — nothing to persist.
        }
      }
    };
  }, [userId, pathname, inChat]);

  if (inChat) return 0;
  return state && userId && state.forId === userId ? state.n : 0;
}
