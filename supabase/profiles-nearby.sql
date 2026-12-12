-- Stoops — profiles_nearby view: zone-level locations for finding
-- neighbours (donate flow, "A neighbour" — Lucas, 2026-12-10).
-- Run this once in the Supabase dashboard: SQL Editor → New query →
-- paste → Run. It is safe to run twice (DROP IF EXISTS / CREATE).
--
-- What it creates:
--   public.profiles_nearby — one row per account that saved a
--     location (location_status = 'granted' + coordinates):
--       id, display_name (first name → username → email handle),
--       zone_lat, zone_lng.
--
-- Privacy ("só zona"): the view exposes ONLY the zone — the
-- coordinates are rounded to 2 decimals (~1.1 km grid), so the
-- exact spot never leaves the database. No email, no full name,
-- no exact latitude/longitude, no birth date. The app shows a
-- neighbour by first name + zone ("Marta · Estrela, 1.2 km") and
-- drops a marker on the rounded zone point, never on their door.
--
-- Why security_invoker = false: profiles RLS lets each user read
-- only their own row, so a plain view would return just the
-- caller's own row. With security_invoker = false the view runs
-- with the owner's privileges and can read every profile — but
-- it only SELECTs the four safe columns above, so nothing else
-- leaks. (Postgres 15+; Supabase runs 15+.) Only logged-in
-- users can read it (grant to authenticated, not anon).
-- The app still filters by distance client-side and never shows
-- anyone closer than their zone.

drop view if exists public.profiles_nearby;

create view public.profiles_nearby
with (security_invoker = false) as
select
  p.id,
  coalesce(
    nullif(split_part(p.full_name, ' ', 1), ''),
    p.username,
    split_part(p.email, '@', 1)
  ) as display_name,
  round(p.latitude::numeric, 2)::double precision as zone_lat,
  round(p.longitude::numeric, 2)::double precision as zone_lng
from public.profiles p
where p.location_status = 'granted'
  and p.latitude is not null
  and p.longitude is not null;

grant select on public.profiles_nearby to authenticated;
