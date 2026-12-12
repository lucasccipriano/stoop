/**
 * Turns saved coordinates into a place name ("Arroios, Lisboa")
 * for the home location chip, via /api/reverse-geocode.
 *
 * Results are cached in localStorage by rounded coordinates, so
 * the chip does not refetch on every visit; a move (new coords)
 * is a new cache key. Never throws — null means "keep the Figma
 * default".
 */
const KEY = "stoops:place-name";

export async function resolvePlaceName(
  lat: number,
  lon: number,
): Promise<string | null> {
  const cacheKey = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const cached = JSON.parse(raw) as Record<string, string>;
      if (cached[cacheKey]) return cached[cacheKey];
    }
  } catch {
    // Corrupt cache: fall through to the network.
  }
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    const res = await fetch(
      `/api/reverse-geocode?lat=${lat}&lon=${lon}`,
      { signal: ctrl.signal },
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as { name?: string | null };
    const name = data?.name ?? null;
    if (name) {
      try {
        const raw = localStorage.getItem(KEY);
        const cached = raw
          ? (JSON.parse(raw) as Record<string, string>)
          : {};
        cached[cacheKey] = name;
        localStorage.setItem(KEY, JSON.stringify(cached));
      } catch {
        // Cache write failing must not break the chip.
      }
    }
    return name;
  } catch {
    return null;
  }
}
