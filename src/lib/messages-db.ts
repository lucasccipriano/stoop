import { getSupabase } from "@/lib/supabase";
import type { Listing } from "@/data/listings";

/**
 * Real user-to-user chat (Lucas, 2026-12-11 — supabase/messages.sql).
 * A buyer taps "Ask seller" on a listing; the app finds or creates
 * the one conversation for that buyer + listing + seller, and both
 * sides message each other in it. The inbox lists the user's
 * conversations (buyer or seller) with the last message and the
 * unread count; the thread receives new messages live via
 * Supabase Realtime. Nothing here throws: a missing setup, a
 * failed query or a table that is not there yet returns null /
 * [] and the UI falls back (the mock João demo thread stays
 * reachable from the TONSTAD detail).
 *
 * Names are denormalised on the conversation row (buyer_name /
 * seller_name) because profiles RLS lets each user read only
 * their own row, so the app cannot look up the other party.
 */

export interface ConversationRow {
  id: string;
  listing_id: string;
  listing_title: string;
  listing_image: string | null;
  buyer_id: string;
  buyer_name: string;
  seller_id: string;
  seller_name: string;
  created_at: string;
  updated_at: string;
}

export interface MessageRow {
  id: string;
  conversation_id: string;
  sender_id: string;
  /** 'user' (a person) or 'boxie' (the listing's assistant). */
  sender_role: string;
  body: string;
  read_at: string | null;
  created_at: string;
}

/**
 * Day-pick notice (Lucas, 2026-12-11): when the buyer confirms
 * pickup days, the choices go to the seller as the buyer's own
 * message and Boxie's confirmation is stored with this sentinel
 * body instead of fixed text — Boxie's answers read differently
 * per viewer, so the thread and the inbox render the sentinel
 * per side: the buyer reads that their choices were sent to the
 * seller; the seller reads "{buyer} chose the following days".
 */
export const PICK_NOTICE_BODY = "[[pick-notice]]";

export function isPickNotice(body: string): boolean {
  return body === PICK_NOTICE_BODY;
}

export interface ConversationPreview {
  conversation: ConversationRow;
  otherId: string;
  otherName: string;
  lastMessage: string | null;
  lastAt: string | null;
  unreadCount: number;
}

/**
 * The conversation for this buyer + listing + seller, creating it
 * on first contact. Returns null when the listing has no real
 * seller (mock catalogue) or the create/read fails.
 */
export async function getOrCreateConversation(
  listing: Listing,
  buyerId: string,
  buyerName: string,
): Promise<ConversationRow | null> {
  const sellerId = listing.sellerId;
  if (!sellerId) return null;
  if (buyerId === sellerId) return null;
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const { data: existing } = await supabase
      .from("conversations")
      .select("*")
      .eq("listing_id", listing.id)
      .eq("buyer_id", buyerId)
      .eq("seller_id", sellerId)
      .maybeSingle();
    if (existing) return existing as ConversationRow;
    const { data: created, error } = await supabase
      .from("conversations")
      .insert({
        listing_id: listing.id,
        listing_title: listing.title,
        listing_image: listing.image || null,
        buyer_id: buyerId,
        buyer_name: buyerName,
        seller_id: sellerId,
        seller_name: listing.seller,
      })
      .select("*")
      .single();
    if (!error && created) return created as ConversationRow;
    // A second tab may have created it first (unique constraint):
    // read it back instead of failing.
    const { data: raced } = await supabase
      .from("conversations")
      .select("*")
      .eq("listing_id", listing.id)
      .eq("buyer_id", buyerId)
      .eq("seller_id", sellerId)
      .maybeSingle();
    return (raced as ConversationRow | null) ?? null;
  } catch {
    return null;
  }
}

/** One conversation by id (RLS: only a participant can read it). */
export async function getConversation(
  conversationId: string,
): Promise<ConversationRow | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("conversations")
      .select("*")
      .eq("id", conversationId)
      .maybeSingle();
    if (error || !data) return null;
    return data as ConversationRow;
  } catch {
    return null;
  }
}

/** The user's conversations, newest activity first. */
export async function listConversations(
  userId: string,
): Promise<ConversationPreview[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("conversations")
      .select("*")
      .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
      .order("updated_at", { ascending: false });
    if (error || !data) return [];
    const rows = data as ConversationRow[];
    if (rows.length === 0) return [];
    const ids = rows.map((r) => r.id);
    const { data: msgs } = await supabase
      .from("messages")
      .select(
        "id, conversation_id, sender_id, sender_role, body, read_at, created_at",
      )
      .in("conversation_id", ids)
      .order("created_at", { ascending: false });
    const byConversation = new Map<string, MessageRow[]>();
    for (const m of (msgs ?? []) as MessageRow[]) {
      const list = byConversation.get(m.conversation_id) ?? [];
      list.push(m);
      byConversation.set(m.conversation_id, list);
    }
    return rows.map((conversation) => {
      const isBuyer = conversation.buyer_id === userId;
      const messages = byConversation.get(conversation.id) ?? [];
      const last = messages[0] ?? null;
      return {
        conversation,
        otherId: isBuyer ? conversation.seller_id : conversation.buyer_id,
        otherName: isBuyer ? conversation.seller_name : conversation.buyer_name,
        lastMessage: last?.body ?? null,
        lastAt: last?.created_at ?? conversation.updated_at,
        unreadCount: messages.filter(
          (m) => m.sender_id !== userId && m.read_at == null,
        ).length,
      };
    });
  } catch {
    return [];
  }
}

/**
 * Total unread messages for the account, with the inbox's own
 * semantics (a message counts when someone else sent it and
 * read_at is still null; Boxie's replies carry the seller as
 * sender, so they count for the buyer, never for the seller).
 * Feeds the "Boxie's plan for today" notification chip on the
 * profile (Lucas, 2026-12-11). Never throws; 0 on any failure.
 */
export async function countUnreadMessages(userId: string): Promise<number> {
  const supabase = getSupabase();
  if (!supabase) return 0;
  try {
    const { data, error } = await supabase
      .from("conversations")
      .select("id")
      .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`);
    if (error || !data || data.length === 0) return 0;
    const ids = (data as { id: string }[]).map((r) => r.id);
    const { count, error: countError } = await supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .in("conversation_id", ids)
      .neq("sender_id", userId)
      .is("read_at", null);
    if (countError) return 0;
    return count ?? 0;
  } catch {
    return 0;
  }
}

/**
 * Conversations with NEW unread activity since a moment —
 * the chat icon badge's count (Lucas, 2026-12-11): the badge
 * counts conversations, not messages, and only the ones with
 * an unread message (someone else's, read_at null) created
 * after `sinceIso` — the last time the user visited the
 * inbox. Conversations already seen in the inbox do not
 * count again until a new message arrives in them. A
 * message counts when it is unread and either someone else
 * sent it OR Boxie did (sender_role "boxie"): Boxie's
 * automatic replies are stored under the seller's id, so
 * they must still notify the seller — Boxie acting in his
 * conversation is new activity for him too (Lucas,
 * 2026-12-11). The seller's own human messages never count
 * for him. Never throws; 0 on any failure.
 */
export async function countNewUnreadConversations(
  userId: string,
  sinceIso: string,
): Promise<number> {
  const supabase = getSupabase();
  if (!supabase) return 0;
  try {
    const { data, error } = await supabase
      .from("conversations")
      .select("id")
      .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`);
    if (error || !data || data.length === 0) return 0;
    const ids = (data as { id: string }[]).map((r) => r.id);
    const { data: msgs, error: msgError } = await supabase
      .from("messages")
      .select("conversation_id")
      .in("conversation_id", ids)
      .or(`sender_id.neq.${userId},sender_role.eq.boxie`)
      .is("read_at", null)
      .gt("created_at", sinceIso);
    if (msgError || !msgs) return 0;
    return new Set(
      (msgs as { conversation_id: string }[]).map((m) => m.conversation_id),
    ).size;
  } catch {
    return 0;
  }
}

/** Messages of one conversation, oldest first. */
export async function listMessages(
  conversationId: string,
): Promise<MessageRow[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });
    if (error || !data) return [];
    return data as MessageRow[];
  } catch {
    return [];
  }
}

/** Sends a message and bumps the conversation so the inbox re-sorts. */
export async function sendMessage(
  conversationId: string,
  senderId: string,
  body: string,
): Promise<MessageRow | null> {
  const text = body.trim();
  if (!text) return null;
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("messages")
      .insert({
        conversation_id: conversationId,
        sender_id: senderId,
        body: text,
      })
      .select("*")
      .single();
    if (error || !data) {
      // Never silent (Lucas, 2026-12-11): a failed send used to
      // vanish without a trace, which made a broken Boxie reply
      // indistinguishable from a missing one.
      console.error("[chat] sendMessage failed:", error?.message ?? "no row returned");
      return null;
    }
    // Best effort: a failed bump only leaves the inbox order stale.
    await supabase
      .from("conversations")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", conversationId);
    return data as MessageRow;
  } catch {
    return null;
  }
}

/** Posts a Boxie reply in the thread, on the seller's behalf.
 *  Called by the buyer's client right after the buyer asks a
 *  listing question Boxie can answer from the listing's data.
 *  sender_id is the conversation's seller (Boxie is the listing's
 *  assistant) and sender_role is 'boxie', so the client renders
 *  it with the Boxie mark and the buyer gets an unread badge. */
export async function sendBoxieMessage(
  conversationId: string,
  sellerId: string,
  body: string,
): Promise<MessageRow | null> {
  const text = body.trim();
  if (!text) return null;
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("messages")
      .insert({
        conversation_id: conversationId,
        sender_id: sellerId,
        sender_role: "boxie",
        body: text,
      })
      .select("*")
      .single();
    if (error || !data) {
      // Never silent (Lucas, 2026-12-11): a rejected Boxie insert
      // (e.g. the sender_role column or the Boxie clause of the
      // INSERT policy missing because an older messages.sql was
      // run) used to look exactly like "Boxie has no answer".
      console.error(
        "[chat] sendBoxieMessage failed:",
        error?.message ?? "no row returned",
      );
      return null;
    }
    await supabase
      .from("conversations")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", conversationId);
    return data as MessageRow;
  } catch {
    return null;
  }
}

/** Marks the other party's unread messages as read. */
export async function markRead(
  conversationId: string,
  userId: string,
): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  try {
    await supabase
      .from("messages")
      .update({ read_at: new Date().toISOString() })
      .eq("conversation_id", conversationId)
      .neq("sender_id", userId)
      .is("read_at", null);
  } catch {
    // Read receipts are best effort.
  }
}

/** Live inserts for one conversation. Returns an unsubscribe. */
export function subscribeToMessages(
  conversationId: string,
  onMessage: (message: MessageRow) => void,
): () => void {
  const supabase = getSupabase();
  if (!supabase) return () => {};
  const channel = supabase
    .channel(`messages:${conversationId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "messages",
        filter: `conversation_id=eq.${conversationId}`,
      },
      (payload) => {
        onMessage(payload.new as MessageRow);
      },
    )
    .subscribe();
  return () => {
    void supabase.removeChannel(channel);
  };
}
