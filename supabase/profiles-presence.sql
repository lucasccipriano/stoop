-- Stoops — profiles_presence view + last_seen_at: online / last
-- seen for the conversation top bar (Lucas, 2026-12-11).
-- Run this once in the Supabase dashboard: SQL Editor → New query →
-- paste → Run. It is safe to run twice.
--
-- What it creates:
--   profiles.last_seen_at — when the account was last active in
--     the app. The app itself writes it (its own row, which the
--     profiles RLS already allows): on sign-in, about once a
--     minute while the app is open, and when the tab comes back.
--   public.profiles_presence — one row per account: id,
--     last_seen_at. Nothing else.
--
-- "Online right now" does NOT come from this table: it comes
-- from Supabase Realtime Presence (the app joins an
-- "online-users" channel while open), which needs no SQL.
-- last_seen_at covers the other two states Lucas asked for:
-- seen recently, and last seen some time ago.
--
-- Why security_invoker = false: profiles RLS lets each user read
-- only their own row, so a plain view would return just the
-- caller's own row. With security_invoker = false the view runs
-- with the owner's privileges and can read every profile — but
-- it only SELECTs id + last_seen_at, so nothing else leaks (same
-- pattern as profiles_nearby). Only logged-in users can read it
-- (grant to authenticated, not anon).
--
-- Until this runs, the app degrades gracefully: the heartbeat
-- write fails silently, last seen reads as unknown, and the chat
-- top bar keeps showing the listing title; "Online" via
-- Realtime Presence already works without it.

alter table public.profiles
  add column if not exists last_seen_at timestamptz;

drop view if exists public.profiles_presence;

create view public.profiles_presence
  with (security_invoker = false) as
select
  p.id,
  p.last_seen_at
from public.profiles p;

grant select on public.profiles_presence to authenticated;
