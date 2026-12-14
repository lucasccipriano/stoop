/**
 * The browser's current position, or null when it cannot be
 * had (no geolocation, permission denied, position
 * unavailable, or timed out twice). Shared by the onboarding
 * location screen and Settings → "Use my location" (Lucas,
 * 2026-12-11) so both ask exactly the same way.
 *
 * Desktop Wi-Fi positioning can be slow and sometimes fails
 * the first attempt even with permission granted: 30s per
 * attempt, retrying once on a timeout (error code 3). A
 * denial or an unavailable position is final.
 *
 * High accuracy (Lucas, 2026-12-12 — a published listing's
 * pickup map pointed at the wrong place): the default
 * (enableHighAccuracy false) lets the browser answer with a
 * coarse fix — IP/Wi-Fi on desktop, cell towers on a phone —
 * and the app saved it without ever looking at
 * coords.accuracy. The pickup circle is only 500 m, so ask
 * for the best fix the device can give (GPS on a phone) and
 * never a cached one. Note geolocation is also a
 * secure-context API: over http://<LAN-IP>:3002 on the phone
 * every call fails, exactly like crypto.randomUUID did —
 * re-saving a location only works on localhost or HTTPS.
 */
export function requestCurrentPosition(
  attemptsLeft = 2,
): Promise<GeolocationPosition | null> {
  if (!("geolocation" in navigator)) return Promise.resolve(null);
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(pos),
      (err) => {
        if (err.code === 3 && attemptsLeft > 1) {
          requestCurrentPosition(attemptsLeft - 1).then(resolve);
        } else {
          resolve(null);
        }
      },
      { timeout: 30000, enableHighAccuracy: true, maximumAge: 0 },
    );
  });
}

/**
 * Why a capture cannot even start, when that is knowable up
 * front: "insecure" when the page is not a secure context
 * (the phone over http://<LAN-IP>:3002 — the browser offers
 * no geolocation there at all, so retrying can never work),
 * "unsupported" when the browser has no geolocation, else
 * null. Callers use it to show the honest message instead of
 * a generic "try again" (Lucas, 2026-12-12: "a localização
 * do app nao esta a funcionar" — it was the insecure test
 * address, and the old error text sent him retrying).
 */
export function locationBlocker(): "insecure" | "unsupported" | null {
  if (typeof window === "undefined") return null;
  if (!window.isSecureContext) return "insecure";
  if (!("geolocation" in navigator)) return "unsupported";
  return null;
}
