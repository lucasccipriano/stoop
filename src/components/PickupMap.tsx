"use client";

import { Circle, MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";

/**
 * Pickup map (Lucas, 2026-12-10): Leaflet + keyless raster tiles
 * showing the pickup AREA, not the exact address: a 500 m circle
 * around the listing's coordinates, no pin. The seller's exact
 * spot stays private, matching the "{place} · area only" copy.
 *
 * Tiles: Esri World Street Map, no key and no account — the
 * first version used CARTO Basemaps, but CARTO's tiles now render
 * an "API KEY REQUIRED" watermark without a key (seen on
 * localhost 2026-12-10), even though the research page said they
 * were keyless. CARTO stays an option with a free key from
 * carto.com/basemaps/apikey; Esri is the keyless fallback.
 * Attribution to Esri is required.
 *
 * Imported with next/dynamic ssr:false (react-leaflet needs the
 * browser). Scroll-wheel zoom is off so the page keeps scrolling
 * on desktop; the zoom control is hidden for a clean card.
 */
export default function PickupMap({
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
