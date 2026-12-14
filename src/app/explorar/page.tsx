"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeftIcon } from "@/components/icons";
import ExploreContent from "@/components/ExploreContent";
import RangeSheet from "@/components/RangeSheet";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { resolvePlaceName } from "@/lib/reverse-geocode";
import { useStoredValue } from "@/lib/storage";
import {
  SEARCH_RADIUS_KEY,
  parseSearchRadiusKm,
  writeSearchRadiusKm,
} from "@/lib/search-radius";

/**
 * See all (3a, node 24:4060): top bar "Near you / Arroios · 1.5 km",
 * search field "A desk that fits 100 cm…", filter chips, results grid.
 * Route chosen: /explorar (keeps the prototype's Portuguese route style;
 * the Figma screen is "See all finds").
 *
 * Location + range (Lucas, 2026-12-11): the place is real — the
 * neighbourhood from the user's saved coordinates, resolved like
 * the home chip (Figma's "Arroios · 1.5 km" was a mock) — and the
 * location line is a button that opens the range sheet, where the
 * search radius is set (persisted; default 3 km). The radius
 * filters the results by real distance where the listing and the
 * user both have coordinates.
 */
export default function ExplorarPage() {
  const { t } = useLanguage();
  const { profile } = useAuth();
  const [placeName, setPlaceName] = useState<string | null>(null);
  // The range is a stored value (useStoredValue): the server
  // render shows the default, the stored value arrives after
  // hydration, and saving re-renders through the subscription
  // — no effect + setState, which the linter forbids.
  const storedRange = useStoredValue(SEARCH_RADIUS_KEY);
  const rangeKm = parseSearchRadiusKm(storedRange);
  const [showRange, setShowRange] = useState(false);
  useEffect(() => {
    if (profile?.latitude == null || profile?.longitude == null) return;
    let cancelled = false;
    resolvePlaceName(profile.latitude, profile.longitude).then((name) => {
      if (!cancelled) setPlaceName(name);
    });
    return () => {
      cancelled = true;
    };
  }, [profile?.latitude, profile?.longitude]);
  // Derived during render (no setState in the effect): without
  // coordinates — or while the name is still resolving — the line
  // keeps Figma's default, so a stale name never shows for a
  // missing or changed position.
  const locationName =
    profile?.latitude != null && profile?.longitude != null
      ? (placeName ?? "Arroios, Lisboa")
      : "Arroios, Lisboa";

  function saveRange(km: number) {
    writeSearchRadiusKm(km);
    setShowRange(false);
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4">
      {/* Top bar (46–102) */}
      <div className="glass-regular glass-bar sticky top-0 z-30 -mx-4 flex items-center gap-2 px-4 py-1.5">
        <Link
          href="/"
          aria-label={t("explore.back")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-surface"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </Link>
        <div className="flex flex-1 flex-col items-center gap-0.5">
          <p className="text-headline font-semibold text-ink">
            {t("explore.nearYou")}
          </p>
          <button
            type="button"
            onClick={() => setShowRange(true)}
            className="flex items-center gap-0.5 text-subheadline text-ink-tertiary hover:text-ink hover:underline"
          >
            {locationName} · {rangeKm} km
            <span aria-hidden="true">⌄</span>
          </button>
        </div>
        <span className="w-11 shrink-0" aria-hidden="true" />
      </div>

      <Suspense fallback={<p className="py-16 text-center">{t("explore.loading")}</p>}>
        <ExploreContent rangeKm={rangeKm} />
      </Suspense>

      {showRange && (
        <RangeSheet
          rangeKm={rangeKm}
          onClose={() => setShowRange(false)}
          onSave={saveRange}
        />
      )}
    </div>
  );
}
