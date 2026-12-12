-- Stoops — offer check (does an offer meet the seller's floor?).
-- Run this once in the Supabase dashboard: SQL Editor → New query →
-- paste → Run. It is safe to run twice (CREATE OR REPLACE).
--
-- What it creates:
--   public.check_offer(p_listing_id uuid, p_offer_cents integer)
--     → boolean. Returns true when the offer meets the seller's
--     minimum price (listing_private.min_price_cents), or the
--     asking price when no minimum was set. Returns false when the
--     listing does not exist.
--
-- The minimum must never be readable by buyers (listing_private
-- is seller-only), so the check runs SECURITY DEFINER and returns
-- only a boolean — the buyer learns whether the offer was
-- accepted, never what the floor is. The app calls it when the
-- buyer submits an offer from the "Make an offer" sheet.

create or replace function public.check_offer(
  p_listing_id uuid,
  p_offer_cents integer
)
returns boolean
language sql
security definer
set search_path = public
as $$
  select coalesce((
    select
      case
        when coalesce(lp.min_price_cents, 0) > 0
          then p_offer_cents >= lp.min_price_cents
        else p_offer_cents >= l.price_cents
      end
    from public.listings l
    left join public.listing_private lp
      on lp.listing_id = l.id
    where l.id = p_listing_id
  ), false);
$$;

revoke all on function public.check_offer(uuid, integer) from public;
grant execute on function public.check_offer(uuid, integer) to anon, authenticated;
