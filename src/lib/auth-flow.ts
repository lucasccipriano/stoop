import type { LocationStatus } from "./supabase";

/** Append ?signedIn=1 so the listing shows the A5 "You're in" toast. */
export function withSignedIn(url: string): string {
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}signedIn=1`;
}

/**
 * Where to go after a successful login: the location screen (A4)
 * while the permission is undecided, otherwise straight back to
 * where the user came from (A5, with the toast flag).
 */
export function nextAfterLogin(
  locationStatus: LocationStatus,
  returnTo: string,
): string {
  const target =
    returnTo && returnTo.startsWith("/") ? returnTo : "/";
  if (locationStatus === "undecided") {
    return `/localizacao?returnTo=${encodeURIComponent(target)}`;
  }
  return withSignedIn(target);
}

const JUST_LOGGED_OUT_KEY = "stoops:just-logged-out";

/**
 * Remember that the user just logged out, so the next login goes
 * home instead of back to the gated tab that sent them to /login
 * (Lucas, 2026-12-11). sessionStorage: it lives for this tab
 * only, and a fresh visit behaves normally.
 */
export function markJustLoggedOut() {
  try {
    sessionStorage.setItem(JUST_LOGGED_OUT_KEY, "1");
  } catch {
    // Private mode / storage blocked: the flag is best-effort.
  }
}

/** Read + clear the flag: a login consumes it exactly once. */
function consumeJustLoggedOut(): boolean {
  try {
    const was = sessionStorage.getItem(JUST_LOGGED_OUT_KEY) === "1";
    sessionStorage.removeItem(JUST_LOGGED_OUT_KEY);
    return was;
  } catch {
    return false;
  }
}

/**
 * Bottom-nav destinations (Lucas, 2026-12-11): after a logout,
 * logging in again from one of these goes home instead of back
 * to the tab. A login with a specific destination (a listing, a
 * conversation) still returns there, so "Ask seller" while
 * logged out is not lost. Call only after a successful login,
 * so a failed attempt keeps the flag for the retry.
 */
const HOME_TABS = ["/perfil", "/favoritos", "/mensagens", "/boxie"];

export function returnToAfterLogout(returnTo: string): string {
  if (!consumeJustLoggedOut()) return returnTo;
  return HOME_TABS.includes(returnTo) ? "/" : returnTo;
}
