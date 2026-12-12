/**
 * Small typed wrapper over the reactive localStorage store in
 * ./storage. `useStoredValue(key, parse)` returns the parsed
 * value (`undefined` on the server render, like FavoritesContext)
 * and re-renders when the stored value changes; `writeStoredValue`
 * writes and notifies every subscriber.
 *
 * Added 2026-12-09: LanguageContext (the other chat's language
 * setting work) imports these from here, and the module did not
 * exist yet, which broke the build. It reuses ./storage rather
 * than a second store, so favourites, language and anything else
 * read from localStorage stay in sync.
 */
import { useMemo } from "react";

import {
  readStoredValue,
  useStoredValue as useStoredRaw,
  writeStoredValue,
} from "./storage";

export { readStoredValue, writeStoredValue };

export function useStoredValue<T>(
  key: string,
  parse: (raw: string | null) => T,
): T | undefined {
  const raw = useStoredRaw(key);
  return useMemo(
    () => (raw === undefined ? undefined : parse(raw)),
    [raw, parse],
  );
}
