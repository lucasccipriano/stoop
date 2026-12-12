"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { loadListingById } from "@/lib/listings-db";
import { useAllListings } from "@/lib/user-listings";
import { formatPrice } from "@/lib/format";
import { replyForListing } from "@/lib/boxie";
import { loadLastSeen, useIsOnline } from "@/lib/presence";
import { anchorDebug, useBottomAnchor } from "@/lib/use-bottom-anchor";
import { postOfferVerdict } from "@/lib/offers";
import { pickupChipsForListing } from "@/lib/sell-draft";
import type { Listing } from "@/data/listings";
import OfferSheet from "@/components/OfferSheet";
import {
  getConversation,
  isPickNotice,
  listMessages,
  markRead,
  PICK_NOTICE_BODY,
  sendBoxieMessage,
  sendMessage,
  subscribeToMessages,
  type ConversationRow,
  type MessageRow,
} from "@/lib/messages-db";
import Composer from "@/components/Composer";
import TypingMessage from "@/components/chat/TypingMessage";
import {
  ArrowLeftIcon,
  BoxieMark,
  EllipsisVerticalIcon,
  SparklesIcon,
} from "@/components/icons";

/**
 * Real user-to-user thread (Lucas, 2026-12-11 — supabase/messages.sql).
 * The other side is a real Stoops user, not Boxie: messages live in
 * Supabase, arrive live via Realtime, and are marked read when the
 * thread is open. The item card links back to the listing and, for
 * the buyer, carries Figma 2d's "Make an offer" / "Reserve now"
 * buttons.
 *
 * Boxie, the listing's assistant, answers the buyer's questions
 * (Lucas, 2026-12-11): a question about the listing's data gets an
 * automatic answer from that data; any other question gets the
 * don't-know reply saying it will notify the seller by name —
 * never silence, never an invented answer. A pickup question (or
 * Reserve now, or an accepted offer) opens the day/time picker
 * (Figma 3d/4d): the buyer picks from the seller's available
 * days and Confirm sends the choices to the seller (5e). The
 * seller's own messages are never answered — the seller is the
 * human in the thread.
 *
 * Timestamps are one small time per sender group (HH:MM, local).
 * Images are not sent yet (text only); the attach button stays off.
 */

function timeOf(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function RealChatThread({
  conversationId,
}: {
  conversationId: string;
}) {
  const { t, lang } = useLanguage();
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [conversation, setConversation] = useState<ConversationRow | null>(
    null,
  );
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  // Day/time picker (Figma 3d/4d) + the chat card's offer sheet.
  // An accepted offer on the detail hands over with ?pickup=1:
  // the picker opens straight away (Lucas, 2026-12-11). The
  // render gates it on the buyer + the seller having set days,
  // and the thread renders nothing while loading, so reading the
  // URL in the initializer cannot mismatch the server render.
  const [showPicker, setShowPicker] = useState(
    () =>
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("pickup") === "1",
  );
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [showOffer, setShowOffer] = useState(false);
  // The listing resolved on demand (the catalogue loads its
  // Supabase rows in the background, so it may not be there yet).
  const [resolvedListing, setResolvedListing] = useState<Listing | null>(
    null,
  );
  // Boxie replies that arrived while this thread is open type
  // out with the typewriter effect (Lucas, 2026-12-11: "sempre
  // que tiver resposta da boxie, precisa ter o efeito na
  // mensagem"). History loaded on open renders in full — only
  // ids added after the first load are in this set.
  const [typedIds, setTypedIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  const allListings = useAllListings();
  const listing = conversation
    ? allListings.find((l) => l.id === conversation.listing_id)
    : undefined;

  // Presence for the top bar (Lucas, 2026-12-11): is the other
  // person online, seen recently, or last seen a while ago?
  // Online is live (Realtime Presence); last seen comes from
  // profiles_presence and refreshes once a minute. Unknown
  // (SQL not run yet) → the sub-line keeps the listing title.
  const otherId = conversation
    ? conversation.buyer_id === userId
      ? conversation.seller_id
      : conversation.buyer_id
    : null;
  const otherOnline = useIsOnline(otherId);
  const [lastSeen, setLastSeen] = useState<string | null>(null);
  // A ticking clock for the "last seen" label (Date.now() in
  // render is impure — the label recomputes when this updates,
  // alongside the once-a-minute refetch).
  const [nowMs, setNowMs] = useState(0);
  useEffect(() => {
    if (!otherId) return;
    let cancelled = false;
    const load = () => {
      void loadLastSeen(otherId).then((ts) => {
        if (cancelled) return;
        setLastSeen(ts);
        setNowMs(Date.now());
      });
    };
    load();
    const interval = setInterval(load, 60_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [otherId]);
  const activeListing = listing ?? resolvedListing ?? undefined;
  // "Make an offer" only exists when the seller accepts
  // offers (the listing's handleOffers); with offers off the
  // card keeps only "Reserve now", full width (Lucas,
  // 2026-12-11). While the listing is unresolved, offers
  // stay on (as today) until it resolves.
  const offersOpen = activeListing?.handleOffers !== false;
  const isBuyer = conversation != null && userId === conversation.buyer_id;
  const pickupChips = activeListing
    ? pickupChipsForListing(activeListing, lang)
    : [];

  async function ensureListing(): Promise<Listing | null> {
    if (activeListing) return activeListing;
    if (!conversation) return null;
    const found = await loadListingById(conversation.listing_id);
    if (found) setResolvedListing(found);
    return found;
  }

  // Load the conversation + its messages once the user is known.
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    (async () => {
      const conv = await getConversation(conversationId);
      if (cancelled) return;
      if (!conv) {
        setMissing(true);
        setLoading(false);
        return;
      }
      setConversation(conv);
      const msgs = await listMessages(conversationId);
      if (cancelled) return;
      setMessages(msgs);
      // The first load is history: Boxie replies in it render in
      // full. Only replies arriving from now on type out.
      initialLoadDone.current = true;
      setLoading(false);
      void markRead(conversationId, userId);
    })();
    return () => {
      cancelled = true;
    };
  }, [conversationId, userId]);

  // Live inserts (dedupe: our own send already appended the row).
  useEffect(() => {
    if (!userId || !conversation) return;
    const unsubscribe = subscribeToMessages(conversationId, (msg) => {
      if (msg.sender_role === "boxie" && initialLoadDone.current) {
        setTypedIds((prev) => new Set(prev).add(msg.id));
      }
      setMessages((prev) =>
        prev.some((m) => m.id === msg.id) ? prev : [...prev, msg],
      );
      if (msg.sender_id !== userId) void markRead(conversationId, userId);
    });
    return unsubscribe;
  }, [conversationId, userId, conversation]);

  // Refetch when the tab comes back (covers a missed Realtime event).
  useEffect(() => {
    if (!userId || !conversation) return;
    const uid = userId;
    function onVisible() {
      if (document.visibilityState !== "visible") return;
      listMessages(conversationId).then((msgs) => {
        setMessages(msgs);
        void markRead(conversationId, uid);
      });
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [conversationId, userId, conversation]);

  // Bottom anchoring (Lucas, 2026-12-11): follow the latest
  // message while pinned to the bottom; the first load jumps
  // straight to it (no animated sweep from the top), later
  // arrivals scroll smoothly. My own message always re-pins,
  // and so does the day picker opening below the thread.
  const { ref: bottomRef, follow, pin, isPinned } = useBottomAnchor();
  const hadMessages = useRef(false);
  // False until the first listMessages resolves — that load is
  // history (renders in full); Boxie replies arriving after it
  // type out (see typedIds).
  const initialLoadDone = useRef(false);
  useEffect(() => {
    if (messages.length === 0) return;
    const last = messages[messages.length - 1];
    const mine =
      last.sender_id === userId && last.sender_role !== "boxie";
    if (mine || showPicker) pin();
    if (!isPinned()) {
      hadMessages.current = true;
      return;
    }
    follow(hadMessages.current ? "smooth" : "auto");
    hadMessages.current = true;
  }, [messages, showPicker, userId, pin, isPinned, follow]);

  function appendMessage(msg: MessageRow | null) {
    if (!msg) return;
    if (msg.sender_role === "boxie") {
      setTypedIds((prev) => new Set(prev).add(msg.id));
    }
    setMessages((prev) =>
      prev.some((m) => m.id === msg.id) ? prev : [...prev, msg],
    );
  }

  async function postBoxie(text: string) {
    if (!conversation) return;
    appendMessage(
      await sendBoxieMessage(conversationId, conversation.seller_id, text),
    );
  }

  async function handleSend(text: string) {
    if (!userId) return;
    appendMessage(await sendMessage(conversationId, userId, text));
    // Boxie answers the BUYER's questions (Lucas, 2026-12-11):
    // a question about the listing's data gets an automatic
    // answer from that data; any other question gets the
    // don't-know reply saying it will notify the seller — never
    // silence. The seller is never answered: the seller is the
    // human in the thread. Rules path (replyForListing), not
    // the model: deterministic, listing-data-only answers in a
    // shared thread, no tokens.
    if (!conversation || userId !== conversation.buyer_id) {
      return;
    }
    // The catalogue (useAllListings) loads its Supabase rows in
    // the background, so the listing may not be there yet when
    // the buyer sends the first question — and a listing that
    // never reached Supabase is never in it at all. Fetch it
    // directly by id instead of staying silent; if even that
    // fails, say so in the console so the cause is visible.
    const resolved = await ensureListing();
    if (!resolved) {
      console.warn(
        "[boxie] no listing found for conversation, staying quiet:",
        conversation.listing_id,
      );
      return;
    }
    const sellerFirst = conversation.seller_name.split(" ")[0];
    const reply = replyForListing(text, resolved, lang);
    if (reply.action === "pickup") {
      // Pickup: the seller's available days as selectable chips
      // (Figma 3d/4d) when they set days; otherwise the place +
      // times as text, as before.
      if (pickupChipsForListing(resolved, lang).length > 0) {
        await postBoxie(t("chat.pickPrompt", { seller: sellerFirst }));
        setSelectedSlots([]);
        setShowPicker(true);
      } else {
        await postBoxie(
          resolved.pickup
            ? t("chat.boxiePickup", {
                location: resolved.location,
                pickup: resolved.pickup,
              })
            : t("chat.boxiePickupNoTime", { location: resolved.location }),
        );
      }
      return;
    }
    if (reply.action === "offer") {
      // A typed offer is the seller's call: Boxie never counters
      // or accepts in words here — it passes the offer on. The
      // structured path is the "Make an offer" sheet. When the
      // seller does not accept offers at all, Boxie says so
      // instead of passing it on (Lucas, 2026-12-11).
      await postBoxie(
        resolved.handleOffers === false
          ? t("chat.boxieOffersOff", { seller: sellerFirst })
          : t("chat.boxieOfferNotify", { seller: sellerFirst }),
      );
      return;
    }
    // Data answer, don't-know + notify, greeting, thanks.
    await postBoxie(reply.text);
  }

  // "Reserve now" (Figma 2d): the buyer asks to reserve, Boxie
  // offers the seller's available days (3d/4d). Without days set,
  // Boxie says where pickup is and that the seller confirms.
  async function handleReserve() {
    if (!userId || !conversation || !isBuyer) return;
    appendMessage(
      await sendMessage(conversationId, userId, t("chat.reserveMessage")),
    );
    const resolved = await ensureListing();
    if (!resolved) return;
    const sellerFirst = conversation.seller_name.split(" ")[0];
    if (pickupChipsForListing(resolved, lang).length > 0) {
      await postBoxie(t("chat.pickPrompt", { seller: sellerFirst }));
      setSelectedSlots([]);
      setShowPicker(true);
    } else {
      await postBoxie(
        resolved.pickup
          ? t("chat.boxiePickup", {
              location: resolved.location,
              pickup: resolved.pickup,
            })
          : t("chat.boxiePickupNoTime", { location: resolved.location }),
      );
    }
  }

  // Confirm the picked days (Figma 4d → 5e): the choices go to
  // the seller as the buyer's message, and Boxie confirms with
  // the pick notice — a sentinel the render turns into the
  // per-viewer text (Lucas, 2026-12-11): the buyer reads that
  // their choices were sent to the seller; the seller reads
  // "{buyer} chose the following days".
  async function confirmSlots() {
    if (!userId || !conversation || selectedSlots.length === 0) return;
    const chosen = pickupChips.filter((c) => selectedSlots.includes(c));
    setShowPicker(false);
    setSelectedSlots([]);
    appendMessage(
      await sendMessage(conversationId, userId, chosen.join(", ")),
    );
    await postBoxie(PICK_NOTICE_BODY);
  }

  // "Make an offer" on the chat card (Figma 2d): the same sheet
  // and verdict as the detail; an accepted offer opens the day
  // picker straight away.
  async function submitChatOffer(offerCents: number) {
    setShowOffer(false);
    if (!userId || !conversation) return;
    const resolved = await ensureListing();
    if (!resolved) return;
    const hasPickupDays = pickupChipsForListing(resolved, lang).length > 0;
    const { accepted } = await postOfferVerdict({
      conversationId,
      buyerId: userId,
      listing: resolved,
      offerCents,
      hasPickupDays,
      t,
    });
    setMessages(await listMessages(conversationId));
    if (accepted && hasPickupDays) {
      setSelectedSlots([]);
      setShowPicker(true);
    }
  }

  if (loading) return null;
  if (missing || !conversation) {
    return (
      <div className="mx-auto flex w-full max-w-[560px] flex-col px-4 pt-24">
        <p className="text-center text-sm leading-5 text-ink-secondary">
          {t("chat.notFound")}
        </p>
        <Link
          href="/mensagens"
          className="mx-auto mt-4 flex h-12 items-center justify-center rounded-full bg-ink px-5 text-sm font-semibold text-white"
        >
          {t("chat.backToChats")}
        </Link>
      </div>
    );
  }

  const otherName =
    conversation.buyer_id === userId
      ? conversation.seller_name
      : conversation.buyer_name;

  // Top-bar presence line: online (with the green dot), seen
  // recently, or last seen {when} — null while unknown, and
  // the sub-line then keeps the listing title, as before.
  const presence: { text: string; online: boolean } | null = (() => {
    if (otherOnline) return { text: t("convo.online"), online: true };
    if (!lastSeen || nowMs === 0) return null;
    const diffMs = nowMs - new Date(lastSeen).getTime();
    if (Number.isNaN(diffMs)) return null;
    const min = Math.floor(diffMs / 60_000);
    if (min < 5) return { text: t("presence.recent"), online: false };
    let when: string;
    if (min < 60) when = t("presence.whenMin", { n: Math.max(min, 1) });
    else if (min < 60 * 24)
      when = t("presence.whenHour", { n: Math.floor(min / 60) });
    else if (min < 60 * 24 * 30) {
      const d = Math.floor(min / (60 * 24));
      when = d === 1 ? t("presence.whenDay") : t("presence.whenDays", { n: d });
    } else when = t("presence.whenLong");
    return { text: t("presence.lastSeen", { when }), online: false };
  })();
  const otherInitial = (otherName || "?").slice(0, 1).toUpperCase();
  const image = activeListing?.image || conversation.listing_image || "";
  const price = activeListing ? formatPrice(activeListing.priceCents) : null;

  // Group consecutive messages from the same sender; one avatar
  // and one timestamp per group. Boxie is its own sender — it
  // never groups with a person's messages.
  type Group = {
    key: string;
    senderId: string;
    isBoxie: boolean;
    items: MessageRow[];
  };
  const groups: Group[] = [];
  for (const m of messages) {
    const isBoxie = m.sender_role === "boxie";
    const key = isBoxie ? "boxie" : m.sender_id;
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(m);
    else groups.push({ key, senderId: m.sender_id, isBoxie, items: [m] });
  }

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col px-4">
      {/* Top bar (same layout as the demo thread) */}
      <div className="sticky top-0 z-30 -mx-4 flex items-center gap-2 bg-page px-4 py-1.5">
        <Link
          href="/mensagens"
          aria-label={t("convo.back")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-surface"
        >
          <ArrowLeftIcon className="h-4 w-4" />
        </Link>
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tile-blush text-base font-semibold text-ink"
        >
          {otherInitial}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold leading-5 text-ink">
            {otherName || "—"}
          </span>
          {presence ? (
            <span className="flex items-center gap-1.5 text-xs leading-4 text-ink-secondary">
              {presence.online && (
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full bg-[#4f6b2e]"
                />
              )}
              <span className="truncate">{presence.text}</span>
            </span>
          ) : (
            <span className="block truncate text-xs leading-4 text-ink-secondary">
              {conversation.listing_title}
            </span>
          )}
        </span>
        <button
          type="button"
          aria-label={t("convo.options")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-surface"
        >
          <EllipsisVerticalIcon className="h-5 w-5" />
        </button>
      </div>

      {/* Item card (Figma 2d) — the row links back to the
          listing; the buyer also gets "Make an offer" and
          "Reserve now", as drawn — except "Make an offer",
          which disappears when the seller does not accept
          offers (Lucas, 2026-12-11). */}
      <div className="mt-4 rounded-[28px] border border-line-focus px-4 py-3">
        <Link
          href={`/anuncio/${conversation.listing_id}`}
          className="flex items-center gap-3"
        >
          {image ? (
            <Image
              src={image}
              alt=""
              width={128}
              height={128}
              className="h-16 w-16 shrink-0 rounded-2xl object-cover"
            />
          ) : (
            <span className="h-16 w-16 shrink-0 rounded-2xl bg-tile-blush" />
          )}
          <div className="min-w-0">
            <p className="truncate text-sm leading-[22px] tracking-[-0.28px] text-ink">
              {conversation.listing_title}
            </p>
            {price && activeListing && (
              <p className="mt-1 text-sm leading-5 text-ink-secondary">
                {price} · {activeListing.status}
              </p>
            )}
          </div>
        </Link>
        {isBuyer && (
          <div className="mt-3 flex gap-2">
            {offersOpen && (
              <button
                type="button"
                onClick={async () => {
                  if (await ensureListing()) setShowOffer(true);
                }}
                className="flex-1 rounded-full bg-surface px-4 py-2 text-sm font-semibold tracking-[-0.28px] text-ink hover:bg-line-subtle"
              >
                {t("detail.makeOffer")}
              </button>
            )}
            <button
              type="button"
              onClick={handleReserve}
              className="flex-1 rounded-full bg-ink px-4 py-2 text-sm font-semibold tracking-[-0.28px] text-white hover:bg-ink/90"
            >
              {t("convo.reserve")}
            </button>
          </div>
        )}
      </div>

      {/* AI tag (same as the demo thread): Boxie, the listing's
          assistant, may answer questions about this item. It
          shows only while the thread is empty — after the first
          message it disappears, like the "Say hi" line below
          (Lucas, 2026-12-11). */}
      {messages.length === 0 && (
        <p className="mt-6 inline-flex h-7 items-center gap-1.5 self-center rounded-full bg-tag-ai px-3 text-[13px] leading-[18px] text-ink">
          <SparklesIcon className="h-3 w-3 shrink-0" />
          {t("convo.aiTag")}
        </p>
      )}

      {/* Thread */}
      <div className="mt-6 flex flex-col gap-4 pb-24" aria-live="polite">
        {messages.length === 0 && (
          <p className="text-center text-sm leading-5 text-ink-secondary">
            {t("chat.sayHi", { name: otherName || "" })}
          </p>
        )}
        {groups.map((group, gi) => {
          const mine = group.senderId === userId && !group.isBoxie;
          const last = group.items[group.items.length - 1];
          if (group.isBoxie) {
            // Boxie, the listing's assistant — the Boxie mark (not
            // the seller's avatar) says who is speaking, so neither
            // side mistakes it for the seller.
            return (
              <div key={gi} className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center">
                  <BoxieMark size={15} />
                </span>
                <div className="flex flex-col items-start gap-1">
                  {group.items.map((m) => {
                    const text = isPickNotice(m.body)
                      ? isBuyer
                        ? t("chat.pickSent", {
                            seller: conversation.seller_name.split(" ")[0],
                          })
                        : t("chat.pickChosen", {
                            buyer: conversation.buyer_name.split(" ")[0],
                          })
                      : m.body;
                    // A Boxie reply that arrived while the thread
                    // is open types out (Lucas, 2026-12-11);
                    // history renders in full. TypingMessage
                    // keeps itself in view while it grows.
                    return typedIds.has(m.id) ? (
                      <TypingMessage
                        key={m.id}
                        text={text}
                        className="max-w-[280px] whitespace-pre-line text-sm leading-5 text-ink"
                      />
                    ) : (
                      <p
                        key={m.id}
                        className="max-w-[280px] whitespace-pre-line text-sm leading-5 text-ink"
                      >
                        {text}
                      </p>
                    );
                  })}
                  <span className="text-[11px] leading-[18px] text-ink-tertiary">
                    {timeOf(last.created_at)}
                  </span>
                </div>
              </div>
            );
          }
          if (mine) {
            return (
              <div key={gi} className="flex flex-col items-end gap-1">
                {group.items.map((m) => (
                  <p
                    key={m.id}
                    className="max-w-[280px] rounded-[20px] rounded-br-[4px] bg-surface px-4 py-2 text-sm leading-5 text-ink"
                  >
                    {m.body}
                  </p>
                ))}
                <span className="text-[11px] leading-[18px] text-ink-tertiary">
                  {timeOf(last.created_at)}
                </span>
              </div>
            );
          }
          return (
            <div key={gi} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-tile-blush text-sm font-semibold text-ink"
              >
                {otherInitial}
              </span>
              <div className="flex flex-col items-start gap-1">
                {group.items.map((m) => (
                  <p
                    key={m.id}
                    className="max-w-[280px] rounded-[20px] bg-tile-peach px-4 py-2 text-sm leading-5 text-ink"
                  >
                    {m.body}
                  </p>
                ))}
                <span className="text-[11px] leading-[18px] text-ink-tertiary">
                  {timeOf(last.created_at)}
                </span>
              </div>
            </div>
          );
        })}
        {/* Day/time picker (Figma 3d/4d): the seller's available
            days as selectable chips; Confirm sends the choices
            to the seller (5e). Buyer only — the seller sees the
            chosen times as the buyer's message. */}
        {isBuyer && showPicker && pickupChips.length > 0 && (
          <div className="mt-2 flex flex-col gap-4">
            <ul
              className="flex flex-wrap gap-2"
              aria-label={t("convo.pickTimes")}
            >
              {pickupChips.map((chip) => {
                const active = selectedSlots.includes(chip);
                return (
                  <li key={chip}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSelectedSlots((prev) =>
                          active
                            ? prev.filter((s) => s !== chip)
                            : [...prev, chip],
                        )
                      }
                      className={
                        active
                          ? "h-8 rounded-full bg-ink px-3 text-[13px] font-medium text-white hover:bg-ink/90"
                          : "h-9 rounded-full border border-line bg-transparent px-3 text-[13px] text-ink hover:border-ink hover:bg-surface"
                      }
                    >
                      {chip}
                    </button>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              onClick={confirmSlots}
              disabled={selectedSlots.length === 0}
              className={
                selectedSlots.length === 0
                  ? "h-12 w-full rounded-full bg-line-subtle text-sm font-semibold text-ink-disabled"
                  : "h-12 w-full rounded-full bg-tile-olive text-sm font-semibold text-white hover:opacity-90"
              }
            >
              {t("convo.confirm")}
            </button>
          </div>
        )}
        <div ref={bottomRef} aria-hidden="true" />
      </div>

      {/* "Make an offer" sheet (Figma 2d card button) */}
      {showOffer && activeListing && (
        <OfferSheet
          listing={activeListing}
          onClose={() => setShowOffer(false)}
          onOffer={submitChatOffer}
        />
      )}

      {/* Composer — full width with 16px side padding (Lucas,
          2026-12-11), in the thread's 560px column. */}
      <div className="fixed inset-x-0 bottom-24 z-40 mx-auto w-full max-w-[560px] px-4">
        <Composer
          placeholder={t("composer.write")}
          showAttach={false}
          variant="conversation"
          fullWidth
          onSend={handleSend}
        />
      </div>

      <AnchorDebugOverlay />
    </div>
  );
}

/**
 * TEMP-DEBUG (2026-12-11): live scroll metrics + the anchor
 * hook's counters, shown while the bottom-anchoring failure is
 * diagnosed on device. Removed once the follow is verified.
 */
function AnchorDebugOverlay() {
  const [, force] = useReducer((x: number) => x + 1, 0);
  useEffect(() => {
    const id = setInterval(force, 300);
    return () => clearInterval(id);
  }, []);
  if (typeof window === "undefined") return null;
  const el = document.documentElement;
  const max = el.scrollHeight - window.innerHeight;
  return (
    <div className="fixed left-2 top-16 z-[60] whitespace-pre rounded bg-black/80 px-2 py-1 font-mono text-[10px] leading-4 text-green-400">
      {`y=${Math.round(window.scrollY)} max=${Math.round(max)} dist=${Math.round(max - window.scrollY)}\nstick=${anchorDebug.stick} follows=${anchorDebug.follows}(${anchorDebug.lastBehavior}) ro=${anchorDebug.roJumps} sev=${anchorDebug.scrollEvents}`}
    </div>
  );
}
