"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { useAuth } from "@/context/AuthContext";
import { accountKey } from "@/lib/account-storage";
import {
  readStoredValue,
  useStoredValue,
  writeStoredValue,
} from "@/lib/storage";

/**
 * Favourites are per account (Lucas, 2026-12-10): the key carries
 * the account id, so a second account starts with no favourites
 * instead of inheriting the first account's. Guests share the
 * "guest" key. The legacy shared key ("stoops:favoritos") is left
 * on disk, unread. This provider must stay inside <AuthProvider>
 * (see layout.tsx) so useAuth works here.
 */

interface FavoritesContextValue {
  favorites: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function parseFavorites(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((v): v is string => typeof v === "string");
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const key = accountKey(user?.id ?? null, "favoritos");
  const raw = useStoredValue(key);
  const favorites = useMemo(() => parseFavorites(raw), [raw]);

  const toggleFavorite = useCallback(
    (id: string) => {
      const current = parseFavorites(readStoredValue(key));
      const next = current.includes(id)
        ? current.filter((f) => f !== id)
        : [...current, id];
      writeStoredValue(key, JSON.stringify(next));
    },
    [key],
  );

  const value = useMemo<FavoritesContextValue>(
    () => ({
      favorites,
      isFavorite: (id: string) => favorites.includes(id),
      toggleFavorite,
    }),
    [favorites, toggleFavorite],
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error("useFavorites tem de ser usado dentro de <FavoritesProvider>");
  }
  return ctx;
}
