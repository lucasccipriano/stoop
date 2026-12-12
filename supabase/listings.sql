-- Stoops — listings table + private minimum price + photo storage.
-- Run this once in the Supabase dashboard: SQL Editor → New query →
-- paste → Run. It is safe to run twice (IF NOT EXISTS / OR REPLACE /
-- DROP POLICY IF EXISTS / ON CONFLICT DO NOTHING).
--
-- What it creates:
--   public.listings — one row per published listing:
--     seller_id (references public.profiles, so deleting the account
--     deletes the listings), title, description, category, material,
--     condition, dimensions, brand, weight, price_cents, urgency,
--     pickup summary/days/slots, stable/smoke_free/pet_free,
--     handle_offers, highlights, location, neighbourhood, status,
--     seller_name/seller_since (denormalised: profiles rows are
--     only readable by their owner, so the catalogue cannot join
--     them for the seller's display name), image_urls, created_at.
--     latitude/longitude: the pickup coordinates for the map
--     (Leaflet + CARTO, 2026-12-10) — the map shows a 500 m circle
--     around them ("area only"), never an exact pin.
--     RLS: anyone can read listings; only the seller can
--     insert/update/delete their own rows.
--   public.listing_private — the seller's minimum price, kept out
--     of the public table on purpose: the minimum must never be
--     readable by buyers (Boxie negotiates with it, never shows
--     it). RLS: only the seller can read/insert/update/delete
--     their own rows.
--   storage bucket "listing-photos" (public) + policies: anyone
--     can read photos; only the signed-in seller can upload to
--     their own folder (<user-id>/<listing-id>/…).

create table if not exists public.listings (
  id uuid primary key,
  seller_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null,
  material text,
  condition text not null
    check (condition in ('New with tags', 'New', 'Very good', 'Good',
      'Fair', 'Needs repair', 'Like new', 'Acceptable')),
  height_cm integer,
  width_cm integer,
  depth_cm integer,
  brand text,
  weight_kg numeric,
  price_cents integer not null default 0,
  urgency text not null default '',
  pickup_summary text not null default '',
  pickup_days text[] not null default '{}',
  pickup_slots jsonb not null default '{}',
  stable boolean not null default false,
  smoke_free boolean not null default false,
  pet_free boolean not null default false,
  handle_offers boolean not null default true,
  highlights text[] not null default '{}',
  location text not null default '',
  neighbourhood text not null default '',
  latitude double precision,
  longitude double precision,
  status text not null default 'Available'
    check (status in ('Available', 'Reserved', 'Available again',
      'Collected')),
  seller_name text not null default '',
  seller_since text not null default '',
  image_urls text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- Pickup coordinates (2026-12-10): added after the table was
-- created, so tables made before this change get them too.
-- Safe to re-run the whole file.
alter table public.listings
  add column if not exists latitude double precision;
alter table public.listings
  add column if not exists longitude double precision;

alter table public.listings enable row level security;

drop policy if exists "Anyone can read listings" on public.listings;
create policy "Anyone can read listings"
  on public.listings for select
  using (true);

drop policy if exists "Sellers can insert their own listings" on public.listings;
create policy "Sellers can insert their own listings"
  on public.listings for insert
  with check (auth.uid() = seller_id);

drop policy if exists "Sellers can update their own listings" on public.listings;
create policy "Sellers can update their own listings"
  on public.listings for update
  using (auth.uid() = seller_id);

drop policy if exists "Sellers can delete their own listings" on public.listings;
create policy "Sellers can delete their own listings"
  on public.listings for delete
  using (auth.uid() = seller_id);

create table if not exists public.listing_private (
  listing_id uuid primary key references public.listings (id) on delete cascade,
  seller_id uuid not null references public.profiles (id) on delete cascade,
  min_price_cents integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.listing_private enable row level security;

drop policy if exists "Sellers can read their own minimum prices" on public.listing_private;
create policy "Sellers can read their own minimum prices"
  on public.listing_private for select
  using (auth.uid() = seller_id);

drop policy if exists "Sellers can insert their own minimum prices" on public.listing_private;
create policy "Sellers can insert their own minimum prices"
  on public.listing_private for insert
  with check (auth.uid() = seller_id);

drop policy if exists "Sellers can update their own minimum prices" on public.listing_private;
create policy "Sellers can update their own minimum prices"
  on public.listing_private for update
  using (auth.uid() = seller_id);

drop policy if exists "Sellers can delete their own minimum prices" on public.listing_private;
create policy "Sellers can delete their own minimum prices"
  on public.listing_private for delete
  using (auth.uid() = seller_id);

-- Photo storage: public bucket, one folder per seller.
insert into storage.buckets (id, name, public)
values ('listing-photos', 'listing-photos', true)
on conflict (id) do nothing;

drop policy if exists "Anyone can read listing photos" on storage.objects;
create policy "Anyone can read listing photos"
  on storage.objects for select
  using (bucket_id = 'listing-photos');

drop policy if exists "Sellers can upload their own listing photos" on storage.objects;
create policy "Sellers can upload their own listing photos"
  on storage.objects for insert
  with check (
    bucket_id = 'listing-photos'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Sellers can update their own listing photos" on storage.objects;
create policy "Sellers can update their own listing photos"
  on storage.objects for update
  using (
    bucket_id = 'listing-photos'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Sellers can delete their own listing photos" on storage.objects;
create policy "Sellers can delete their own listing photos"
  on storage.objects for delete
  using (
    bucket_id = 'listing-photos'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
