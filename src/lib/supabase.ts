import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase (PostgreSQL + Auth) — the real backend for accounts.
 * Phase 1 is auth only: signup / login / session / profile row
 * (username, name, birth date, location). Listings, messages and
 * favourites still live in localStorage and migrate later.
 *
 * The client is null when the project is not configured yet
 * (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY missing
 * from .env.local). Auth screens show a setup notice instead of
 * crashing, so the prototype keeps working without keys.
 */

export type LocationStatus = "undecided" | "granted" | "declined";

export type Profile = {
  id: string;
  username: string | null;
  full_name: string | null;
  birth_date: string | null;
  email: string | null;
  location_status: LocationStatus;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
};

let client: SupabaseClient | null | undefined;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  if (!isSupabaseConfigured()) {
    client = null;
    return client;
  }
  client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
  );
  return client;
}
