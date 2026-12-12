import { getSupabase } from "@/lib/supabase";

/**
 * Nearby users, from the privacy-safe profiles_nearby view
 * (supabase/profiles-nearby.sql — Lucas, 2026-12-10).
 *
 * The view exposes only the zone: display name (first name) and
 * coordinates rounded to 2 decimals (~1.1 km grid). The exact
 * spot never leaves the database, so the app shows a neighbour
 * by first name + zone ("Marta · Estrela, 1.2 km") and drops a
 * marker on the rounded zone point, never on their door.
 *
 * Distance is computed client-side from the rounded zone point
 * (haversine), so it is approximate by design. The query never
 * throws: if the view is not set up yet (the SQL has not been
 * run) or Supabase is not configured, it returns null and the
 * caller falls back to the flow without nearby users.
 */

export interface NearbyUser {
  id: string;
  name: string;
  /** Rounded zone point (~1.1 km grid), never the exact spot. */
  zoneLat: number;
  zoneLng: number;
  /** Approximate distance from the requester, in km. */
  distanceKm: number;
}

export const NEARBY_RADIUS_KM = 5;

export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.sqrt(a));
}

/**
 * Users near (latitude, longitude), closest first. Returns null
 * when the view cannot be read (SQL not run yet / Supabase not
 * configured) — the caller treats that as "no nearby data" and
 * keeps the flow working. The requester themself is excluded.
 */
export async function fetchNearbyUsers(
  latitude: number,
  longitude: number,
  userId: string | null,
  radiusKm: number = NEARBY_RADIUS_KM,
): Promise<NearbyUser[] | null> {
  try {
    const supabase = getSupabase();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("profiles_nearby")
      .select("id, display_name, zone_lat, zone_lng");
    if (error || !data) return null;
    const nearby: NearbyUser[] = [];
    for (const row of data as {
      id: string;
      display_name: string | null;
      zone_lat: number | null;
      zone_lng: number | null;
    }[]) {
      if (row.id === userId) continue;
      if (row.zone_lat == null || row.zone_lng == null) continue;
      const distanceKm = haversineKm(
        latitude,
        longitude,
        row.zone_lat,
        row.zone_lng,
      );
      if (distanceKm > radiusKm) continue;
      nearby.push({
        id: row.id,
        name: row.display_name ?? "",
        zoneLat: row.zone_lat,
        zoneLng: row.zone_lng,
        distanceKm,
      });
    }
    nearby.sort((a, b) => a.distanceKm - b.distanceKm);
    return nearby;
  } catch {
    return null;
  }
}
