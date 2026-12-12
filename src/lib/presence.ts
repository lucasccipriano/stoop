import { useSyncExternalStore } from "react";
import { getSupabase } from "@/lib/supabase";
import type { RealtimeChannel } from "@supabase/supabase-js";

/**
 * Presence for the conversation top bar (Lucas, 2026-12-11):
 * is the other person online, seen recently, or last seen a
 * while ago?
 *
 * - Online now: Supabase Realtime Presence. While the app is
 *   open, the signed-in user joins the "online-users" channel
 *   (started from AuthContext); every client in the channel
 *   sees who else is there. No SQL needed.
 * - Last seen: profiles.last_seen_at, written by the app for
 *   its own account (heartbeat from AuthContext) and read for
 *   the other party through the profiles_presence view
 *   (supabase/profiles-presence.sql — id + last_seen_at only).
 *   Until Lucas runs that SQL, reads return null and the top
 *   bar falls back to the listing title.
 *
 * The online set lives in module state (same pattern as the
 * listings cache in user-listings.ts), shared by every
 * subscriber through useSyncExternalStore.
 */

let channel: RealtimeChannel | null = null;
let trackedUserId: string | null = null;
const onlineIds = new Set<string>();
const listeners = new Set<() => void>();

function notify() {
  for (const l of listeners) l();
}

export function startPresence(userId: string) {
  const supabase = getSupabase();
  if (!supabase || trackedUserId === userId) return;
  stopPresence();
  trackedUserId = userId;
  channel = supabase.channel("online-users", {
    config: { presence: { key: userId } },
  });
  channel
    .on("presence", { event: "sync" }, () => {
      const state = channel?.presenceState() ?? {};
      onlineIds.clear();
      for (const key of Object.keys(state)) onlineIds.add(key);
      notify();
    })
    .subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await channel?.track({ user_id: userId });
      }
    });
}

export function stopPresence() {
  const supabase = getSupabase();
  if (channel && supabase) void supabase.removeChannel(channel);
  channel = null;
  trackedUserId = null;
  if (onlineIds.size > 0) {
    onlineIds.clear();
    notify();
  }
}

/** Is this account in the app right now? */
export function useIsOnline(userId: string | null): boolean {
  return useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => {
        listeners.delete(onChange);
      };
    },
    () => (userId ? onlineIds.has(userId) : false),
    () => false,
  );
}

/**
 * Heartbeat: stamp the account's own last_seen_at. Silent on
 * failure — before profiles-presence.sql runs, the column does
 * not exist and the update simply errors.
 */
export async function touchLastSeen(userId: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  try {
    await supabase
      .from("profiles")
      .update({ last_seen_at: new Date().toISOString() })
      .eq("id", userId);
  } catch {
    // Column missing (SQL not run yet) — presence still works.
  }
}

/** The other party's last_seen_at (ISO), or null when unknown. */
export async function loadLastSeen(userId: string): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("profiles_presence")
      .select("last_seen_at")
      .eq("id", userId)
      .maybeSingle();
    if (error || !data) return null;
    return (data as { last_seen_at: string | null }).last_seen_at;
  } catch {
    return null;
  }
}
