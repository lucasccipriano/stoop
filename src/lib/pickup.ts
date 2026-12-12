/**
 * Pickup state machine — Boxie phase 3 (prototype, no backend).
 *
 * Flow (from boxie-agente-desenho-v1.md, phase 3):
 *   none → proposed → confirmed → completed
 * - proposed: the buyer picked one or more slots; Boxie sent them
 *   to the seller and waits for confirmation.
 * - confirmed: the seller confirmed ONE of the proposed slots.
 *   The listing becomes "Reserved" and Boxie tells the buyer.
 * - completed: after the pickup, the buyer confirms it happened;
 *   the listing becomes "Collected" and the thread closes.
 * - back to proposed: "Something came up" reopens slot picking.
 *
 * In the prototype there is no real seller and no server, so:
 * - the seller is simulated in the conversation page: they confirm
 *   the first proposed slot (in slot order — in the real version
 *   the seller picks in their own app);
 * - the state lives in localStorage per conversation
 *   (`stoops:pickup-<id>:<account>`), so a refresh keeps the pickup
 *   and the item card shows the right status. Each account has its
 *   own pickup state (Lucas, 2026-12-10): a second account starts
 *   with no pickup instead of inheriting the first account's;
 * - the reminder is a card the conversation shows while the
 *   pickup is confirmed ("Reminder — pickup Sun 22 · 09:00–
 *   11:00, Estrela, Lisbon"). Real push reminders need a
 *   server and notification permission — that is phase 3 of
 *   the real version, not the prototype.
 *
 * Transport is NOT part of this state machine: there is no
 * transport provider and flow H is diagram-only, so a transport
 * question still escalates to the seller (see src/lib/boxie.ts).
 */

import { accountKey } from "@/lib/account-storage";

export type PickupStatus = "none" | "proposed" | "confirmed" | "completed";

export interface PickupState {
  status: PickupStatus;
  /** Slots the buyer proposed, in slot order. */
  proposed: string[];
  /** The slot the seller confirmed, or null. */
  confirmedSlot: string | null;
}

export const EMPTY_PICKUP: PickupState = {
  status: "none",
  proposed: [],
  confirmedSlot: null,
};

function key(conversationId: string, userId: string | null): string {
  return accountKey(userId, `pickup-${conversationId}`);
}

export function loadPickup(
  conversationId: string,
  userId: string | null,
): PickupState {
  try {
    const raw = window.localStorage.getItem(key(conversationId, userId));
    if (!raw) return EMPTY_PICKUP;
    const data = JSON.parse(raw) as Partial<PickupState>;
    if (
      data.status !== "proposed" &&
      data.status !== "confirmed" &&
      data.status !== "completed"
    ) {
      return EMPTY_PICKUP;
    }
    return {
      status: data.status,
      proposed: Array.isArray(data.proposed) ? data.proposed : [],
      confirmedSlot:
        typeof data.confirmedSlot === "string" ? data.confirmedSlot : null,
    };
  } catch {
    return EMPTY_PICKUP;
  }
}

export function savePickup(
  conversationId: string,
  state: PickupState,
  userId: string | null,
): void {
  try {
    window.localStorage.setItem(
      key(conversationId, userId),
      JSON.stringify(state),
    );
  } catch {
    // Storage full or unavailable — the pickup still works for
    // this session; a refresh just loses it.
  }
}

/** The simulated seller confirms the first proposed slot. */
export function sellerConfirms(proposed: string[]): string | null {
  return proposed.length > 0 ? proposed[0] : null;
}

/** Listing status shown on the item card for a pickup state. */
export function statusForPickup(
  pickup: PickupState,
  listingStatus: string,
): string {
  if (pickup.status === "confirmed") return "Reserved";
  if (pickup.status === "completed") return "Collected";
  return listingStatus;
}
