import { useEffect, useMemo, useSyncExternalStore } from "react";
import { LISTINGS, type Listing } from "@/data/listings";
import { useAuth } from "@/context/AuthContext";
import { loadMyListings, loadRemoteListings } from "@/lib/listings-db";
import { accountKey } from "@/lib/account-storage";
import {
  readStoredValue,
  useStoredValue,
  writeStoredValue,
} from "@/lib/storage";

/** Legacy unscoped key (before 2026-12-10): every account on this
 * device shared it. Kept only for the one-time migration below. */
export const LEGACY_LISTINGS_KEY = "stoops:anuncios";

/**
 * Remote-listing invalidation (Lucas, 2026-12-11): the hooks
 * below load the Supabase rows once per mount. Deleting a
 * listing only removed the local copy, so the stale remote twin
 * reappeared in the merged list until the next reload — the
 * delete did not "reflect" in the interface. Invalidating
 * refetches the remote rows, and the deleted id is hidden at
 * once (ids are UUIDs, never reused, so the tombstone can never
 * hide a future listing), so the row disappears the moment the
 * delete succeeds. The version and the deleted ids travel as
 * one state object, so the hooks' memos can depend on it
 * without an eslint exception.
 */
type RemoteListingsState = {
  version: number;
  deletedIds: ReadonlySet<string>;
};
let remoteListingsState: RemoteListingsState = {
  version: 0,
  deletedIds: new Set<string>(),
};
const remoteListingsListeners = new Set<() => void>();

export function invalidateRemoteListings(deletedId?: string): void {
  const deletedIds = new Set(remoteListingsState.deletedIds);
  if (deletedId) deletedIds.add(deletedId);
  remoteListingsState = {
    version: remoteListingsState.version + 1,
    deletedIds,
  };
  remoteListingsListeners.forEach((l) => l());
}

function useRemoteListingsState(): RemoteListingsState {
  return useSyncExternalStore(
    (onChange) => {
      remoteListingsListeners.add(onChange);
      return () => {
        remoteListingsListeners.delete(onChange);
      };
    },
    () => remoteListingsState,
    // Server snapshot (required for prerendering): the version
    // starts at 0 on the server, same as on the first client
    // render — the client takes over from there.
    () => remoteListingsState,
  );
}

/** Last fetched remote rows, kept at module level so a page
 * that remounts shows the listings at once instead of an
 * empty catalogue that repopulates a moment later (Lucas,
 * 2026-12-11: on every page the listings disappeared and came
 * back / changed order when he refreshed or returned). The
 * rows are only a starting point: every mount still refetches
 * in the background and the cache updates when the fresh rows
 * arrive. The cache is keyed by account, because the rows carry
 * the minimum price attached to the caller's own listings —
 * another account must never read them. A full reload clears
 * it (module state), so a stale cache never survives one. */
const EMPTY_REMOTE_ROWS: Listing[] = [];
type RemoteRowsEntry = { userId: string | null; rows: Listing[] };
let remoteRowsCache: {
  all: RemoteRowsEntry | null;
  mine: RemoteRowsEntry | null;
} = { all: null, mine: null };
const remoteRowsListeners = new Set<() => void>();

function setRemoteRowsCache(
  key: "all" | "mine",
  userId: string | null,
  rows: Listing[],
): void {
  const current = remoteRowsCache[key];
  // A failed fetch returns [] just like a genuinely empty
  // catalogue — never let a failure wipe the rows a previous
  // visit already loaded. Listings deleted in the app are still
  // hidden at once by the deletedIds tombstones above.
  if (
    rows.length === 0 &&
    current &&
    current.userId === userId &&
    current.rows.length > 0
  ) {
    return;
  }
  remoteRowsCache = { ...remoteRowsCache, [key]: { userId, rows } };
  remoteRowsListeners.forEach((l) => l());
}

/** Cached remote rows for the current account, or [] when the
 * cache belongs to another account (or nothing fetched yet). */
function useCachedRemoteRows(key: "all" | "mine"): Listing[] {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const entry = useSyncExternalStore(
    (onChange) => {
      remoteRowsListeners.add(onChange);
      return () => {
        remoteRowsListeners.delete(onChange);
      };
    },
    () => remoteRowsCache[key],
    () => remoteRowsCache[key],
  );
  return entry && entry.userId === userId ? entry.rows : EMPTY_REMOTE_ROWS;
}

function listingsKey(userId: string | null | undefined): string {
  return accountKey(userId, "anuncios");
}

function isListing(value: unknown): value is Listing {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.title === "string" &&
    typeof v.priceCents === "number" &&
    typeof v.category === "string" &&
    typeof v.location === "string" &&
    typeof v.seller === "string" &&
    typeof v.description === "string" &&
    typeof v.image === "string"
  );
}

export function parseUserListings(
  raw: string | null | undefined,
): Listing[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Listings saved before the Figma rebuild lack the new fields;
    // fill them with safe defaults so the detail page never crashes.
    return parsed.filter(isListing).map((l) => ({
      ...l,
      neighbourhood: l.neighbourhood ?? l.location,
      distanceM: l.distanceM ?? 0,
      status: l.status ?? "Available",
      tile: l.tile ?? "#F6F3EF",
    }));
  } catch {
    return [];
  }
}

/**
 * TEMPORARY one-time wipe (Lucas, 2026-12-11): delete ALL local
 * listings on this device — every account's key
 * (stoops:anuncios:<account-id>), the guest key and the legacy
 * shared key — because Lucas is starting from zero. Runs once,
 * on the first page load after it lands, then never again.
 * The Supabase rows are deleted separately (see
 * supabase/delete-all-listings.sql, run in the SQL Editor).
 * REMOVE this function and its call below once Lucas confirms
 * the catalogue is empty, so it never ships as product
 * behaviour. (It also replaces the temporary prune from
 * 2026-12-10, removed in the same change: keeping Supabase
 * listings while deleting local-only ones is moot when
 * everything goes.)
 */
const WIPE_FLAG_KEY = "stoops:wiped-all-listings";

function wipeAllLocalListingsOnce(): void {
  if (typeof window === "undefined") return;
  if (readStoredValue(WIPE_FLAG_KEY) === "1") return;
  let removed = 0;
  for (let i = window.localStorage.length - 1; i >= 0; i--) {
    const k = window.localStorage.key(i);
    if (
      k &&
      (k === LEGACY_LISTINGS_KEY || k.startsWith("stoops:anuncios:"))
    ) {
      removed += parseUserListings(readStoredValue(k)).length;
      // writeStoredValue(null) removes the key and notifies the
      // hooks reading it, so the catalogue empties on this load.
      writeStoredValue(k, null);
    }
  }
  writeStoredValue(WIPE_FLAG_KEY, "1");
  console.log(`[listings] wiped all local listings: removed ${removed}`);
}

/** The seller's own listings: this browser's first, then their
 * Supabase rows (any device). A listing saved in both places
 * (same id) appears once, with the local copy winning — it
 * carries the photo as a data URL, which renders even offline.
 * Guests (no account) see only the local ones, since publishing
 * works logged out too. */
export function useMyListings(): Listing[] {
  const local = useUserListings();
  const { user } = useAuth();
  // Remote rows come from the module cache (see above), so
  // returning to the page shows them at once; the fetch below
  // only refreshes them in the background.
  const remote = useCachedRemoteRows("mine");
  const remoteState = useRemoteListingsState();
  useEffect(() => {
    if (!user?.id) return;
    let alive = true;
    loadMyListings(user.id).then((rows) => {
      if (alive) setRemoteRowsCache("mine", user.id, rows);
    });
    return () => {
      alive = false;
    };
  }, [user?.id, remoteState.version]);
  // Logged out, the remote rows stay in state but are not shown
  // (derived inside the memo, so no setState in the effect above).
  return useMemo(() => {
    const seen = new Set(local.map((l) => l.id));
    const visibleRemote = user?.id ? remote : [];
    return [
      ...local,
      ...visibleRemote.filter(
        (r) => !seen.has(r.id) && !remoteState.deletedIds.has(r.id),
      ),
    ];
  }, [local, remote, user?.id, remoteState]);
}

/** Replaces one of the seller's local listings by id (e.g. the
 * 1e.1 "Renew at €160" price change). Remote rows are not
 * touched — there is no update endpoint for them yet. */
export function updateUserListing(
  id: string,
  patch: Partial<Listing>,
  userId: string | null,
): void {
  const existing = loadUserListings(userId);
  writeStoredValue(
    listingsKey(userId),
    JSON.stringify(
      existing.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    ),
  );
}


/** Anúncios criados pelo utilizador neste navegador (protótipo, sem backend). */
export function loadUserListings(userId: string | null): Listing[] {
  return parseUserListings(readStoredValue(listingsKey(userId)));
}

/**
 * One-time migration of the legacy shared key (Lucas, 2026-12-10):
 * listings created by this account — the seller matches the
 * account's name, username or email — move to the account's own
 * key, and so do guest publishes (seller "You"), which were made
 * on this device by the person now signing in. Listings of other
 * accounts stay in the legacy key and migrate when their account
 * signs in. Runs once per account per page load.
 */
const migratedFor = new Set<string>();

function migrateLegacyListings(
  userId: string,
  identifiers: (string | null | undefined)[],
): void {
  if (migratedFor.has(userId)) return;
  migratedFor.add(userId);
  const legacy = parseUserListings(readStoredValue(LEGACY_LISTINGS_KEY));
  if (legacy.length === 0) return;
  const mine = legacy.filter(
    (l) =>
      l.seller === "You" ||
      identifiers.some((id) => !!id && l.seller === id),
  );
  if (mine.length === 0) return;
  const mineIds = new Set(mine.map((l) => l.id));
  const others = legacy.filter((l) => !mineIds.has(l.id));
  const current = loadUserListings(userId);
  const seen = new Set(current.map((l) => l.id));
  writeStoredValue(
    listingsKey(userId),
    JSON.stringify([...current, ...mine.filter((l) => !seen.has(l.id))]),
  );
  if (others.length === 0) {
    writeStoredValue(LEGACY_LISTINGS_KEY, null);
  } else {
    writeStoredValue(LEGACY_LISTINGS_KEY, JSON.stringify(others));
  }
}

export function useUserListings(): Listing[] {
  const { user, profile } = useAuth();
  const key = listingsKey(user?.id ?? null);
  const raw = useStoredValue(key);
  // TEMPORARY (Lucas, 2026-12-11): one-time wipe of all local
  // listings — Lucas is starting from zero. Runs before the
  // migration below, so there is nothing left to migrate.
  // Remove with the function.
  useEffect(() => {
    wipeAllLocalListingsOnce();
  }, []);
  useEffect(() => {
    if (!user) return;
    migrateLegacyListings(user.id, [
      profile?.full_name,
      profile?.username,
      user.email,
      typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name
        : null,
      typeof user.user_metadata?.username === "string"
        ? user.user_metadata.username
        : null,
    ]);
  }, [user, profile]);
  // Local listings belong to this account (per-account key),
  // so one published before sellerId was saved (Lucas,
  // 2026-12-11) gets the current account's id here — otherwise
  // the detail footer cannot tell it is yours or open a chat
  // with its seller. Guests keep no sellerId (no account).
  return useMemo(() => {
    const listings = parseUserListings(raw);
    if (!user?.id) return listings;
    return listings.map((l) =>
      l.sellerId ? l : { ...l, sellerId: user.id },
    );
    // The memo reads user.id, so the React Compiler needs the
    // whole user object as a dep, not just user.id.
  }, [raw, user]);
}

/**
 * The full catalogue for Explore / Favourites: the seller's own
 * listings from this browser first, then listings saved in
 * Supabase (any device), then the mock listings (none left —
 * LISTINGS is empty since the 12 examples were deleted on
 * 2026-12-11). A listing saved in both places (same id) appears
 * once, with the local copy winning — it carries the photo as a
 * data URL, which renders even offline. Remote rows come from
 * the module cache (see above), so a page that remounts shows
 * them at once; every mount still refetches them in the
 * background.
 */
export function useAllListings(): Listing[] {
  const local = useUserListings();
  const { user } = useAuth();
  // Remote rows come from the module cache (see above), so
  // returning to the page shows them at once; the fetch below
  // only refreshes them in the background.
  const remote = useCachedRemoteRows("all");
  const remoteState = useRemoteListingsState();
  useEffect(() => {
    let alive = true;
    loadRemoteListings(user?.id ?? null).then((rows) => {
      if (alive) setRemoteRowsCache("all", user?.id ?? null, rows);
    });
    return () => {
      alive = false;
    };
  }, [user?.id, remoteState.version]);
  return useMemo(() => {
    const seen = new Set(local.map((l) => l.id));
    return [
      ...local,
      ...remote.filter(
        (r) => !seen.has(r.id) && !remoteState.deletedIds.has(r.id),
      ),
      ...LISTINGS,
    ];
  }, [local, remote, remoteState]);
}

export function saveUserListing(
  listing: Listing,
  userId: string | null,
): void {
  const existing = loadUserListings(userId);
  writeStoredValue(
    listingsKey(userId),
    JSON.stringify([listing, ...existing]),
  );
}

/**
 * Replace a local listing by id, or add it when it is not on this
 * device yet (edit, Lucas, 2026-12-11: a listing that only exists
 * in Supabase gets a local copy when it is edited — the catalogue
 * merge dedupes by id, local winning).
 */
export function upsertUserListing(
  listing: Listing,
  userId: string | null,
): void {
  const existing = loadUserListings(userId);
  const i = existing.findIndex((l) => l.id === listing.id);
  writeStoredValue(
    listingsKey(userId),
    JSON.stringify(
      i >= 0
        ? existing.map((l, j) => (j === i ? listing : l))
        : [listing, ...existing],
    ),
  );
}

/**
 * After a listing syncs to Supabase, its photos are hosted in
 * Storage — swap the local copy's data URLs for the hosted
 * URLs (Lucas, 2026-12-12: publishing crashed with
 * QuotaExceededError because every local listing embedded
 * its photos as base64 in one localStorage value, ~5 MB
 * quota). The swap only happens on an exact count match of
 * http URLs: uploadListingPhotos skips failed photos, so a
 * shorter array would misalign the gallery, and the local
 * fallback path ("/listings/…") is not a hosted URL.
 */
export function swapListingPhotosToRemote(
  userId: string | null,
  listingId: string,
  urls: string[],
): void {
  const existing = loadUserListings(userId);
  const listing = existing.find((l) => l.id === listingId);
  if (!listing) return;
  const current = listing.photos ?? [listing.image];
  if (urls.length !== current.length) return;
  if (!urls.every((u) => u.startsWith("http"))) return;
  upsertUserListing({ ...listing, image: urls[0], photos: urls }, userId);
}

/**
 * Delete a local listing by id (Lucas, 2026-12-11). The Supabase
 * row is deleted separately (see deleteListingFromSupabase) —
 * the storage hooks notify, so the list re-renders at once, and
 * the remote rows are invalidated too: without that, the stale
 * remote twin reappeared in the merged list until the next
 * reload, so the delete did not reflect in the interface.
 */
export function deleteUserListing(
  id: string,
  userId: string | null,
): void {
  const existing = loadUserListings(userId);
  writeStoredValue(
    listingsKey(userId),
    JSON.stringify(existing.filter((l) => l.id !== id)),
  );
  invalidateRemoteListings(id);
}
