"use client";

import { useEffect, useRef, useState } from "react";
import { Circle, MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";

/**
 * Pickup map: shows the pickup AREA, not the exact address — a
 * 500 m circle around the listing's coordinates, no pin. The
 * seller's exact spot stays private, matching the
 * "{place} · area only" copy.
 *
 * Provider (Lucas, 2026-12-12 — he asked for Google Maps as the
 * reference and creates the key himself): when
 * NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is set in .env.local, the map
 * is Google Maps (Maps JavaScript API, loaded at runtime, no
 * extra dependency); when it is not set — or the Google script
 * or key fails — the map falls back to the keyless Leaflet +
 * Esri tiles, so the card never breaks. Same drawing either
 * way: centre on the coordinates, zoom 15, 500 m terracotta
 * circle, no default UI, scroll-wheel zoom off so the page
 * keeps scrolling on desktop. Google pricing (verified
 * 2026-12-10): 10,000 free Dynamic Maps loads/month, then
 * $7/1,000; the key needs a billing-enabled Google Cloud
 * project and must be restricted by HTTP referrer and to the
 * Maps JavaScript API only.
 *
 * Leaflet tiles: Esri World Street Map, no key and no account —
 * the first version used CARTO Basemaps, but CARTO's tiles now
 * render an "API KEY REQUIRED" watermark without a key (seen on
 * localhost 2026-12-10). Attribution to Esri is required.
 *
 * Imported with next/dynamic ssr:false (both providers need the
 * browser).
 */

const GOOGLE_MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

/* Minimal Google Maps surface — only what this component uses,
   so no @types/google.maps dependency is needed. */
interface GoogleLatLng {
  lat: number;
  lng: number;
}
interface GoogleMapInstance {
  setCenter: (center: GoogleLatLng) => void;
}
interface GoogleCircleInstance {
  setCenter: (center: GoogleLatLng) => void;
  setMap: (map: GoogleMapInstance | null) => void;
}
interface GoogleMapsNamespace {
  Map: new (
    el: HTMLElement,
    options: Record<string, unknown>,
  ) => GoogleMapInstance;
  Circle: new (
    options: Record<string, unknown>,
  ) => GoogleCircleInstance;
}

let googleMapsPromise: Promise<GoogleMapsNamespace> | null = null;

function loadGoogleMaps(apiKey: string): Promise<GoogleMapsNamespace> {
  if (googleMapsPromise) return googleMapsPromise;
  googleMapsPromise = new Promise((resolve, reject) => {
    const w = window as unknown as {
      google?: { maps?: GoogleMapsNamespace };
      __stoopsMapsReady?: () => void;
      gm_authFailure?: () => void;
    };
    if (w.google?.maps) {
      resolve(w.google.maps);
      return;
    }
    w.__stoopsMapsReady = () => {
      if (w.google?.maps) resolve(w.google.maps);
      else reject(new Error("Google Maps loaded without a namespace"));
    };
    // Google calls this global when the key is rejected (wrong
    // key, API not enabled, referrer not allowed).
    w.gm_authFailure = () =>
      reject(new Error("Google Maps rejected the key"));
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly&callback=__stoopsMapsReady`;
    script.async = true;
    script.onerror = () =>
      reject(new Error("Google Maps script failed to load"));
    document.head.appendChild(script);
  });
  return googleMapsPromise;
}

function GooglePickupMap({
  latitude,
  longitude,
}: {
  latitude: number;
  longitude: number;
}) {
  const divRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<GoogleMapInstance | null>(null);
  const circleRef = useRef<GoogleCircleInstance | null>(null);
  const coordsRef = useRef<GoogleLatLng>({ lat: latitude, lng: longitude });
  // Starts failed when there is no key (the default export only
  // renders this component with one, but the fallback stays one
  // state away if that ever changes).
  const [failed, setFailed] = useState(() => !GOOGLE_MAPS_KEY);

  useEffect(() => {
    if (!GOOGLE_MAPS_KEY) return;
    let cancelled = false;
    loadGoogleMaps(GOOGLE_MAPS_KEY)
      .then((maps) => {
        if (cancelled || !divRef.current || mapRef.current) return;
        const center = coordsRef.current;
        const map = new maps.Map(divRef.current, {
          center,
          zoom: 15,
          disableDefaultUI: true,
          scrollwheel: false,
          zoomControl: false,
          clickableIcons: false,
          // One-finger / mouse drag pans the map, like Leaflet's
          // default over this card.
          gestureHandling: "greedy",
        });
        mapRef.current = map;
        circleRef.current = new maps.Circle({
          map,
          center,
          radius: 500,
          strokeColor: "#C4552E",
          strokeOpacity: 1,
          strokeWeight: 1.5,
          fillColor: "#C4552E",
          fillOpacity: 0.12,
          clickable: false,
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    // Keep the latest coordinates for the async map creation,
    // and re-centre map + circle when they change.
    coordsRef.current = { lat: latitude, lng: longitude };
    mapRef.current?.setCenter({ lat: latitude, lng: longitude });
    circleRef.current?.setCenter({ lat: latitude, lng: longitude });
  }, [latitude, longitude]);

  if (failed) return <LeafletPickupMap latitude={latitude} longitude={longitude} />;
  return (
    <div
      ref={divRef}
      className="h-[200px] w-full overflow-hidden rounded-2xl"
      style={{ zIndex: 0 }}
    />
  );
}

function LeafletPickupMap({
  latitude,
  longitude,
}: {
  latitude: number;
  longitude: number;
}) {
  return (
    <MapContainer
      center={[latitude, longitude]}
      zoom={15}
      scrollWheelZoom={false}
      zoomControl={false}
      className="h-[200px] w-full rounded-2xl"
      style={{ zIndex: 0 }}
    >
      <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
        attribution="Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community"
      />
      <Circle
        center={[latitude, longitude]}
        radius={500}
        pathOptions={{
          color: "#C4552E",
          weight: 1.5,
          fillColor: "#C4552E",
          fillOpacity: 0.12,
        }}
      />
    </MapContainer>
  );
}

export default function PickupMap({
  latitude,
  longitude,
}: {
  latitude: number;
  longitude: number;
}) {
  if (GOOGLE_MAPS_KEY) {
    return <GooglePickupMap latitude={latitude} longitude={longitude} />;
  }
  return <LeafletPickupMap latitude={latitude} longitude={longitude} />;
}
