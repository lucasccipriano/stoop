-- Stoops — real user-to-user chat (Lucas, 2026-12-11).
-- Run this once in the Supabase dashboard: SQL Editor → New query →
-- paste → Run. It is safe to run twice (IF NOT EXISTS / OR REPLACE /
-- DROP POLICY IF EXISTS).
--
-- What it creates:
--   public.conversations — one row per buyer + listing + seller:
--     id, listing_id (text — listing ids are strings; mock ids
--     like "1" and Supabase UUIDs both fit), listing_title and
--     listing_image (denormalised for the inbox, so the row reads
--     even if the listing is later deleted), buyer_id, buyer_name,
--     seller_id, seller_name, created_at, updated_at.
--     Unique (listing_id, buyer_id, seller_id): one conversation
--     per buyer and listing.
--   public.messages — one row per message:
--     id, conversation_id, sender_id, body, read_at (null until
--     the other party opens the thread), created_at.
--
-- Names are denormalised (like listings.seller_name) because
-- profiles RLS lets each user read only their own row, so the
-- app cannot look up the other party's profile name.
--
-- Row Level Security: only the two participants can read a
-- conversation or its messages, and only a participant can
-- write. A buyer creates the conversation when they tap
-- "Ask seller" on a listing; the seller sees it in their inbox.
--
-- Realtime: messages (and conversations, for the inbox's last
-- message) are added to the supabase_realtime publication, so
-- the thread receives new messages live. If Realtime is not
-- enabled on the project the chat still works — messages load
-- on open and on send — but new messages from the other side
-- only appear after a reload.

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  listing_id text not null,
  listing_title text not null default '',
  listing_image text,
  buyer_id uuid not null references auth.users (id) on delete cascade,
  buyer_name text not null default '',
  seller_id uuid not null references auth.users (id) on delete cascade,
  seller_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (listing_id, buyer_id, seller_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references auth.users (id) on delete cascade,
  -- 'user' (a person) or 'boxie' (the listing's assistant). A Boxie
  -- reply is stored with sender_id = the conversation's seller —
  -- Boxie speaks on the seller's behalf — so the buyer gets an
  -- unread badge for it and the seller does not. The client renders
  -- sender_role = 'boxie' with the Boxie mark, never as the seller.
  sender_role text not null default 'user'
    check (sender_role in ('user', 'boxie')),
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- Migration for tables created before sender_role existed
-- (messages.sql run before 2026-12-11): add the column; the
-- check is only on the CREATE TABLE above, the app only ever
-- writes 'user' or 'boxie'.
alter table public.messages
  add column if not exists sender_role text not null default 'user';

create index if not exists messages_conversation_created_idx
  on public.messages (conversation_id, created_at);
create index if not exists conversations_participants_updated_idx
  on public.conversations (buyer_id, seller_id, updated_at desc);

alter table public.conversations enable row level security;
alter table public.messages enable row level security;

-- Conversations: participants can read; the buyer creates it.
drop policy if exists "Participants can read conversations" on public.conversations;
create policy "Participants can read conversations"
  on public.conversations for select
  using (auth.uid() = buyer_id or auth.uid() = seller_id);

drop policy if exists "Buyer can create a conversation" on public.conversations;
create policy "Buyer can create a conversation"
  on public.conversations for insert
  with check (auth.uid() = buyer_id);

drop policy if exists "Participants can update a conversation" on public.conversations;
create policy "Participants can update a conversation"
  on public.conversations for update
  using (auth.uid() = buyer_id or auth.uid() = seller_id);

-- Messages: only participants of the conversation can read or
-- write them; a sender can only write as themself.
drop policy if exists "Participants can read messages" on public.messages;
create policy "Participants can read messages"
  on public.messages for select
  using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.buyer_id = auth.uid() or c.seller_id = auth.uid())
    )
  );

drop policy if exists "Participants can send messages" on public.messages;
create policy "Participants can send messages"
  on public.messages for insert
  with check (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.buyer_id = auth.uid() or c.seller_id = auth.uid())
    )
    and (
      -- Your own message, or a Boxie reply posted on the seller's
      -- behalf (the buyer's client posts it when Boxie answers a
      -- listing question). A participant could fake a Boxie
      -- message this way; a server-side post would close that.
      auth.uid() = sender_id
      or (
        sender_role = 'boxie'
        and sender_id = (
          select c.seller_id from public.conversations c
          where c.id = conversation_id
        )
      )
    )
  );

drop policy if exists "Participants can mark messages read" on public.messages;
create policy "Participants can mark messages read"
  on public.messages for update
  using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.buyer_id = auth.uid() or c.seller_id = auth.uid())
    )
  );

-- Realtime (live messages in the thread, live inbox).
-- Guarded so the file stays safe to run twice.
do $$ begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'conversations'
  ) then
    alter publication supabase_realtime add table public.conversations;
  end if;
end $$;
