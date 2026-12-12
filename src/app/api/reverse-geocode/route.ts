import { NextResponse } from "next/server";

/**
 * GET /api/reverse-geocode?lat=38.73&lon=-9.14
 *
 * Turns coordinates into a "Neighbourhood, City" name for the home
 * location chip, via OpenStreetMap Nominatim — free, no key (the
 * prototype chat noted a reverse-geocoding API was the only missing
 * piece for a real place name). Server-side so the request carries
 * a proper User-Agent per Nominatim's usage policy. Never throws:
 * any failure returns { name: null } and the chip keeps its Figma
 * default ("Arroios, Lisboa").
 *
 * Names come back in Portuguese (accept-language=pt), matching
 * the hardcoded chip text they replace.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const lat = Number(url.searchParams.get("lat"));
  const lon = Number(url.searchParams.get("lon"));
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    Math.abs(lat) > 90 ||
    Math.abs(lon) > 180
  ) {
    return NextResponse.json({ name: null });
  }
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=14&addressdetails=1&accept-language=pt`,
      {
        headers: { "User-Agent": "Stoops/1.0 (prototype)" },
        signal: AbortSignal.timeout(10000),
      },
    );
    if (!res.ok) return NextResponse.json({ name: null });
    const data = (await res.json()) as {
      address?: Record<string, string>;
    };
    const a = data?.address ?? {};
    // The neighbourhood field varies by place: Lisbon's freguesias
    // come back as "village" (Arroios), others as suburb or
    // neighbourhood.
    const area =
      a.suburb ??
      a.neighbourhood ??
      a.village ??
      a.city_district ??
      a.quarter ??
      a.borough ??
      null;
    const city =
      a.city ?? a.town ?? a.municipality ?? a.county ?? null;
    const name = area && city ? `${area}, ${city}` : (city ?? area ?? null);
    return NextResponse.json({ name });
  } catch {
    return NextResponse.json({ name: null });
  }
}
