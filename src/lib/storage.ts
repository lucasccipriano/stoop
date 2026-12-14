import { useCallback, useSyncExternalStore } from "react";

const cache = new Map<string, string | null>();
const listeners = new Map<string, Set<() => void>>();

function notify(key: string) {
  listeners.get(key)?.forEach((listener) => listener());
}

export function readStoredValue(key: string): string | null {
  if (typeof window === "undefined") return null;
  if (!cache.has(key)) {
    cache.set(key, window.localStorage.getItem(key));
  }
  return cache.get(key) ?? null;
}

export function writeStoredValue(key: string, value: string | null): void {
  if (typeof window === "undefined") return;
  if (value === null) {
    window.localStorage.removeItem(key);
  } else {
    try {
      window.localStorage.setItem(key, value);
    } catch (err) {
      // QuotaExceededError (Lucas, 2026-12-12): the local
      // listings store filled localStorage (photo data URLs)
      // and publishing crashed on this line with an uncaught
      // error. The in-memory cache stays authoritative for
      // the session — degrade persistence, never throw.
      console.warn(`[storage] could not persist "${key}":`, err);
    }
  }
  cache.set(key, value);
  notify(key);
}

/**
 * Lê um valor do localStorage de forma reativa.
 * Devolve `undefined` enquanto o valor ainda não foi resolvido (render do
 * servidor), `null` quando não há valor guardado e a string guardada nos
 * restantes casos.
 */
export function useStoredValue(key: string): string | null | undefined {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      let set = listeners.get(key);
      if (!set) {
        set = new Set();
        listeners.set(key, set);
      }
      set.add(onStoreChange);
      const onStorage = (event: StorageEvent) => {
        if (event.key === key) {
          cache.delete(key);
          onStoreChange();
        }
      };
      window.addEventListener("storage", onStorage);
      return () => {
        set?.delete(onStoreChange);
        window.removeEventListener("storage", onStorage);
      };
    },
    [key],
  );
  const getSnapshot = useCallback(
    () => readStoredValue(key),
    [key],
  );
  const getServerSnapshot = useCallback(
    () => undefined as string | null | undefined,
    [],
  );
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
