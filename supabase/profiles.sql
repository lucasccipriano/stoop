-- Stoops — profiles table + helpers for the onboarding flow (A3/A4 + A2).
-- Run this once in the Supabase dashboard: SQL Editor → New query →
-- paste → Run. It is safe to run twice (IF NOT EXISTS / OR REPLACE).
--
-- What it creates:
--   public.profiles — one row per account (id = auth.users.id):
--     username (unique), full_name, birth_date, email (copied from
--     auth.users at signup; backfilled for existing rows below),
--     location_status ('undecided' | 'granted' | 'declined'),
--     latitude, longitude.
--   Row Level Security: a user can only read/insert/update their own row.
--   is_username_available(text) — used by the signup form for the
--     inline "username em uso" error (A2 flow).
--   email_for_username(text) — lets the login field accept "Email or
--     username" (A3) by resolving the username to its account email.
--     It only returns the email for an exact username match.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique,
  full_name text,
  birth_date date,
  email text,
  location_status text not null default 'undecided'
    check (location_status in ('undecided', 'granted', 'declined')),
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now()
);

-- Migration for tables created before the email column existed:
-- add it if missing, then fill existing rows from auth.users.
alter table public.profiles add column if not exists email text;

update public.profiles p
set email = u.email
from auth.users u
where u.id = p.id
  and p.email is null;

alter table public.profiles enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create or replace function public.is_username_available(p_username text)
returns boolean
language sql
stable
security definer
as $$
  select not exists (
    select 1 from public.profiles where username = p_username
  );
$$;

create or replace function public.email_for_username(p_username text)
returns text
language sql
stable
security definer
as $$
  select u.email
  from auth.users u
  join public.profiles p on p.id = u.id
  where p.username = p_username
  limit 1;
$$;

grant execute on function public.is_username_available(text) to anon, authenticated;
grant execute on function public.email_for_username(text) to anon, authenticated;
