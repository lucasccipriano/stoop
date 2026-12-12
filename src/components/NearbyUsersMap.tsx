"use client";

import L from "leaflet";
import { Circle, MapContainer, Marker, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { NearbyUser } from "@/lib/nearby-users";

/**
 * Nearby-users map (donate flow, "A neighbour" — Lucas, 2026-12-10):
 * Leaflet + keyless Esri tiles, centred on the donor. The donor's
 * own pickup AREA is the 500 m circle (same as PickupMap); each
 * neighbour is a terracotta dot on their ZONE point — the
 * profiles_nearby view only exposes coordinates rounded to
 * ~1.1 km, so a dot is an approximate zone, never their door.
 *
 * A plain divIcon (no image asset) so there is no missing
 * default-marker-icon problem with the bundler.
 *
 * Imported with next/dynamic ssr:false (react-leaflet needs the
 * browser). Scroll-wheel zoom is off so the page keeps scrolling
 * on desktop; the zoom control is hidden for a clean card.
 */
const zoneDot = L.divIcon({
  className: "nearby-user-marker",
  html: `<span style="display:block;width:16px;height:16px;border-radius:9999px;background:#C4552E;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3)"></span>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

export default function NearbyUsersMap({
  latitude,
  longitude,
  users,
}: {
  latitude: number;
  longitude: number;
  users: NearbyUser[];
}) {
  return (
    <MapContainer
      center={[latitude, longitude]}
      zoom={14}
      scrollWheelZoom={false}
      zoomControl={false}
      className="h-[240px] w-full overflow-hidden rounded-[28px]"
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
      {users.map((u) => (
        <Marker
          key={u.id}
          position={[u.zoneLat, u.zoneLng]}
          icon={zoneDot}
        />
      ))}
    </MapContainer>
  );
}
