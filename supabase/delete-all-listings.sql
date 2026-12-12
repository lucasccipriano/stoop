-- Delete ALL listings (Lucas, 2026-12-11): starting from zero.
-- Run once in Supabase → SQL Editor. The minimum-price rows in
-- public.listing_private disappear automatically (on delete
-- cascade on listing_id), and the photos in the listing-photos
-- bucket are deleted too — without their rows they would be
-- orphaned and unreachable.
-- This only touches listings. The accounts stay, and the
-- conversations keep their denormalised title/image — their
-- item card would link to a listing that no longer exists
-- (see the optional block below).
delete from public.listings;
delete from storage.objects where bucket_id = 'listing-photos';

-- Optional: also delete the conversations about these listings
-- (a fully clean slate). Messages disappear automatically
-- (on delete cascade on conversation_id). Uncomment to run.
-- delete from public.conversations;
