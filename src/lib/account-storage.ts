/**
 * Per-account local data (Lucas, 2026-12-10): each account has its
 * own listings, favourites, chats, pickup state and Boxie log.
 * Before this, every account on this device shared one localStorage
 * key, so a second account saw the first account's listings.
 * Guests share the "guest" namespace. Device preferences (the
 * language setting, the place-name cache) stay shared — they are
 * not account data.
 */
export function accountKey(
  userId: string | null | undefined,
  base: string,
): string {
  return userId ? `stoops:${base}:${userId}` : `stoops:${base}:guest`;
}
