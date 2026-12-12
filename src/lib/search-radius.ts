import { readStoredValue, writeStoredValue } from "./storage";

/**
 * Search radius for Explore (Lucas, 2026-12-11): the maximum
 * distance shown on "Near you", set from the range sheet the
 * location line opens. Persisted in localStorage so the choice
 * survives a reload. The Settings distance slider is a separate,
 * currently local-only setting and does not share this value —
 * unifying the two is a follow-up if Lucas wants one radius
 * everywhere.
 */
export const SEARCH_RADIUS_KEY = "stoops:search-radius-km";
export const DEFAULT_SEARCH_RADIUS_KM = 3;
export const SEARCH_RADIUS_MIN_KM = 1;
export const SEARCH_RADIUS_MAX_KM = 30;

function clampKm(km: number): number {
  if (!Number.isFinite(km)) return DEFAULT_SEARCH_RADIUS_KM;
  return Math.min(
    SEARCH_RADIUS_MAX_KM,
    Math.max(SEARCH_RADIUS_MIN_KM, Math.round(km)),
  );
}

/**
 * The stored value is a string (or null/undefined while
 * unresolved): an invalid or missing value falls back to the
 * default, a valid one is clamped to the slider's range.
 */
export function parseSearchRadiusKm(
  raw: string | null | undefined,
): number {
  if (raw === null || raw === undefined) return DEFAULT_SEARCH_RADIUS_KM;
  return clampKm(Number(raw));
}

export function readSearchRadiusKm(): number {
  return parseSearchRadiusKm(readStoredValue(SEARCH_RADIUS_KEY));
}

export function writeSearchRadiusKm(km: number): void {
  // Through writeStoredValue so the useStoredValue subscribers
  // (the Explore top bar + results) re-render with the new value.
  writeStoredValue(SEARCH_RADIUS_KEY, String(clampKm(km)));
}
