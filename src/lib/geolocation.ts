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
      { timeout: 30000 },
    );
  });
}
