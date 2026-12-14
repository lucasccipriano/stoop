"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Composer from "@/components/Composer";
import ActionTray from "@/components/sell/ActionTray";
import PhotoAttachCard from "@/components/sell/PhotoAttachCard";
import TypingMessage from "@/components/chat/TypingMessage";
import { askBoxie } from "@/lib/boxie-client";
import {
  extractSearchFilters,
  findListings,
  isGiveMessage,
  isSearchQuery,
  isSellMessage,
  mergeFilters,
  type SearchFilters,
} from "@/lib/boxie-find";
import {
  clearBoxieThread,
  readBoxieThread,
  saveBoxieThread,
  type SavedBoxieMsg,
} from "@/lib/boxie-thread";
import { useAllListings } from "@/lib/user-listings";
import { setPendingDonatePhotos } from "@/lib/donate";
import type { Listing } from "@/data/listings";
import { formatPrice } from "@/lib/format";
import { useLanguage } from "@/context/LanguageContext";
import { useFirstName } from "@/lib/use-first-name";
import { useRequireAuth } from "@/lib/use-require-auth";
import { ArrowLeftIcon, BoxieMark, CameraIcon, ChevronDownIcon, HeartIcon, SearchIcon, TagIcon, XIcon } from "@/components/icons";

/**
 * Boxie chat (1c, node 39:3214 + 2c, nodes 41:3471 / 41:3561).
 * 1c: welcome with the 96px Boxie mark, heading "What do you want to do
 * today, Marta?", subline "I'm Boxie. I'll handle the boring bits.",
 * three picker rows and the floating composer.
 * 2c (41:3471) is named "thinking" but shows the TYPING state (typed
 * text + send button); the real thinking state is 41:3561 (user bubble
 * + "Boxie's thinking…"). Both are implemented here.
 * Figma copy quirks kept verbatim: all three picker subtitles are
 * "Snap it, I'll write the post". The thinking indicator's step prop
 * ("1") is undefined in Figma — a single thinking step is used.
 * (The picker here stays rows: the chips form applies only in the
 * sell chat, below a Boxie presentation — see SellChat.)
 *
 * Find flow (2026-12-10): tapping "Find something" puts the chat
 * in find mode — Boxie asks what the user is looking for, and the
 * answer runs the finder (src/lib/boxie-find.ts: item + colour +
 * price, EN+PT) over the full catalogue, shown as tappable cards.
 * A later message refines the search ("só os verdes", "até 150€"):
 * its filters merge with the last ones. A question about a named
 * listing ("quanto custa a secretária?") is not a search — Boxie
 * answers it from that listing, as before. The sell chat hands
 * the find flow over with ?find=1 (see below): opening in find
 * mode, so the thread continues instead of landing on an empty
 * welcome that wipes what the user just saw (Lucas, 2026-12-10).
 *
 * Give flow (2026-12-10): a give intent ("Give something away")
 * gets Boxie's reply and then the photo attach shows below it
 * in this chat — the same PhotoAttachCard as the sell flow
 * (dashed card, ExampleFan, "Add a photo", Take photo /
 * Gallery), not the /doar K1 armchair tile. The flow no longer
 * jumps to /doar's K1 chat (that screen is disregarded).
 * Continue hands the photos to /doar, which starts at the
 * destination step instead of K1. The sell chat hands the
 * give flow over with ?give=1 (like find with ?find=1): a
 * fresh give conversation, so the thread continues instead
 * of landing on an empty welcome.
 *
 * Top-left (Lucas, 2026-12-10): once an option is chosen it is
 * a back arrow, not a close — it returns to the initial chat
 * with the 3 options. On the welcome itself it stays a close
 * (to Home). "Sell something" leaves for /publicar, so the
 * sell flow carries the same arrow: the navigation adds
 * ?from=boxie and the photos + analysing steps show a back
 * arrow to /boxie instead of the close to Home — the thread
 * is empty when the picker is tapped, so the welcome with
 * the 3 options comes back; from the "Add photos" CTA the
 * conversation restores instead.
 *
 * The conversation is kept (Lucas, 2026-12-10): the thread is
 * saved per account (src/lib/boxie-thread.ts) and restored on
 * mount, so leaving the chat to open a listing and coming back
 * returns to the conversation, not to the welcome screen. A
 * "Nova conversa" button in the top bar starts fresh — Figma's
 * top bar has only a spacer there.
 *
 * Scroll follows the latest like Claude (Lucas, 2026-12-10):
 * the newest user message anchors to the top of the viewport,
 * 16px below the sticky header (scroll-mt-[72px]), with the reply
 * below it — the current exchange is what is shown, and older
 * messages are above, seen only by scrolling up. The anchor
 * holds even when the reply is long (the reply flows below
 * it); scrolling up pauses the anchor and shows a
 * jump-to-latest button. On coming back to the chat the anchor
 * starts from the last message sent. The composer stays fixed
 * to the viewport bottom so it is always there to reply.
 */
/** A chat message. Result listings are stored as ids and resolved
    against the current catalogue at render time (see boxie-thread),
    so a card appears once its listing has loaded and the thread
    never carries a photo's data URL into storage. */
type Msg = SavedBoxieMsg;

const PICKER = [
  {
    id: "sell",
    labelKey: "boxie.sell",
    tile: "bg-accent-soft",
    Icon: TagIcon,
  },
  {
    id: "find",
    labelKey: "boxie.find",
    tile: "bg-info-bg",
    Icon: SearchIcon,
  },
  {
    id: "give",
    labelKey: "boxie.give",
    tile: "bg-success-bg",
    Icon: HeartIcon,
  },
] as const;

/**
 * Boxie replies are data-driven now (src/lib/boxie.ts, phase 1):
 * sell / find / give, plus answers about a named listing read from
 * that listing's data. The canned replyFor below was replaced.
 */

function BoxieChat() {
  const { t, lang } = useLanguage();
  const { firstName, loggedIn } = useFirstName();
  // The welcome greets the logged-in user by name (Lucas, 2026-12-10):
  // "Marta" is only the Figma demo for guests — /boxie is login-gated,
  // so a guest never sees this, and a logged-in user without a name on
  // file gets the greeting without a name, never "Marta".
  const welcomeTitle2 = !loggedIn
    ? t("boxie.welcomeTitle2", { name: "Marta" })
    : firstName
      ? t("boxie.welcomeTitle2", { name: firstName })
      : t("boxie.welcomeTitle2NoName");
  const searchParams = useSearchParams();
  const router = useRouter();
  const sayParam = searchParams.get("say");
  // The Boxie chat is for accounts only (Lucas, 2026-12-10): a guest
  // is sent to login, and the carried-over message is kept in the
  // return trip so it is sent once they are back.
  const { loading: authLoading, user } = useRequireAuth(
    sayParam ? `/boxie?say=${encodeURIComponent(sayParam)}` : "/boxie",
  );
  const [messages, setMessages] = useState<Msg[]>([]);
  /** True once the saved thread has been read (see the restore
      effect below): the save effect must not run before that, or
      the initial empty state would wipe the stored thread. */
  const [threadReady, setThreadReady] = useState(false);
  /** Following the latest message (Claude-like, Lucas, 2026-12-10):
      true while the user is near the bottom of the conversation.
      New content only auto-scrolls while this is true; scrolling
      up to read an old message pauses the follow and shows a
      jump button instead of yanking the view back down. */
  const [nearBottom, setNearBottom] = useState(true);
  const [thinking, setThinking] = useState(false);
  /** Typed a selling intent: offer the jump to the photos step (5a). */
  const [sellCta, setSellCta] = useState(false);
  /** Give flow (Lucas, 2026-12-10): after Boxie's reply to a
      give intent, the photo attach shows below it in this chat
      (instead of jumping to /doar) — the photos are attached
      here, and Continue hands them to /doar, which starts at
      the destination step. The photos live only in this page's
      state (never in the saved thread); only the flag below is
      kept, so coming back shows the attach again, empty. */
  const [givePhotos, setGivePhotos] = useState<string[]>([]);
  const [showGivePhotos, setShowGivePhotos] = useState(false);
  // Photo attach (same camera + gallery pattern as /doar K1 and
  // the sell photos step): camera via getUserMedia with gallery
  // fallback, downscaled to 1200px JPEG data URLs.
  const MAX_GIVE_PHOTOS = 5;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const cameraFileRef = useRef<HTMLInputElement | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  /** Find mode (2026-12-10): the user tapped "Find something" and
      Boxie asked what they are looking for — the next messages are
      searches, run through the finder, until the user changes topic
      (a message with no search filters falls back to the normal
      chat, and stays in find mode for the next try). */
  const [findMode, setFindMode] = useState(false);
  const lastFiltersRef = useRef<SearchFilters | null>(null);
  const listings = useAllListings();
  /** Result cards resolve their listing ids against the catalogue
      at render time, so a card appears once its listing (local or
      Supabase) has loaded, and a deleted listing's card drops. */
  const listingsById = useMemo(
    () => new Map(listings.map((l) => [l.id, l])),
    [listings],
  );
  const saidRef = useRef(false);
  const findStartedRef = useRef(false);
  const giveStartedRef = useRef(false);
  const restoredRef = useRef(false);
  // Stable message ids: TypingMessage keys on them, so a re-render
  // never restarts a reply's typing animation.
  const idRef = useRef(0);
  const nextId = () => `m${++idRef.current}`;
  const bottomRef = useRef<HTMLDivElement>(null);
  /** The newest user message (Claude-like anchor, Lucas,
      2026-12-10): the current exchange is shown with it at the
      top of the viewport, older messages above it. */
  const lastUserMsgRef = useRef<HTMLParagraphElement>(null);
  /** True while a restored thread still needs its return anchor
      (Lucas, 2026-12-10): on coming back to the chat the view
      anchors to the last message sent, even if the user had
      scrolled up when they left. Consumed by the scroll effect
      below, once. */
  const justRestoredRef = useRef(false);

  // Track whether the user is following the latest message.
  // "Following" means the end of the messages is near the
  // viewport bottom — not the bottom of the page, which sits a
  // full spacer below the last message (see below).
  useEffect(() => {
    const onScroll = () => {
      const rect = bottomRef.current?.getBoundingClientRect();
      // No messages yet: follow by default.
      if (!rect) {
        setNearBottom(true);
        return;
      }
      setNearBottom(rect.bottom <= window.innerHeight + 120);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Claude-like focus (Lucas, 2026-12-10): the newest user
  // message anchors to the top of the viewport, with the reply
  // below it — the current exchange is what is shown, and older
  // messages are above, seen only by scrolling up. The anchor
  // holds even when the reply is long: the reply flows below it
  // and the user scrolls down to read it, instead of the view
  // dropping to the bottom and showing the old exchange above
  // the new one (the bug Lucas reported after returning from a
  // detail and searching again). Scrolling up pauses the anchor
  // and shows a jump-to-latest button; sending a message
  // always returns to the anchor. On coming back to the chat
  // the anchor starts from the last message sent, 16px below
  // the sticky header (scroll-mt-[72px], header is 56px).
  useEffect(() => {
    if (messages.length === 0) return;
    const last = messages[messages.length - 1];
    // A new user message always returns to the anchor, even if
    // the user had scrolled up to read an old message.
    if (last.role === "user") {
      lastUserMsgRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      justRestoredRef.current = false;
      return;
    }
    // On return (restored thread), always anchor to the last
    // message sent, even if the user had scrolled up when they
    // left — coming back lands on the latest exchange.
    if (justRestoredRef.current) {
      justRestoredRef.current = false;
      lastUserMsgRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    // A Boxie reply: keep the anchor while the user is
    // following. If they scrolled up, leave the view alone.
    if (!nearBottom) return;
    lastUserMsgRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [messages, thinking, nearBottom]);

  function stopCamera() {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    setCameraOpen(false);
  }
  useEffect(() => stopCamera, []);

  async function openCamera() {
    setCameraError(null);
    setCameraStarting(true);
    setCameraOpen(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("unsupported");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setCameraError(t("photos.noCamera"));
      stopCamera();
      cameraFileRef.current?.click();
    } finally {
      setCameraStarting(false);
    }
  }

  /** The tray's camera button, under the same rule as the
   * attach card: the in-app camera where it can exist
   * (secure contexts), the phone's own camera — the capture
   * input inside the card — everywhere else (Lucas,
   * 2026-12-12). */
  function handleTakePhoto() {
    if (typeof navigator.mediaDevices?.getUserMedia === "function") {
      void openCamera();
    } else {
      cameraFileRef.current?.click();
    }
  }

  function capturePhoto() {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;
    const max = 1200;
    const scale = Math.min(1, max / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL("image/jpeg", 0.82);
    setGivePhotos((prev) =>
      prev.length < MAX_GIVE_PHOTOS ? [...prev, url] : prev,
    );
    stopCamera();
  }

  /** Continue with the attached photos: hand them to /doar,
      which starts at the destination step (analysing) instead
      of its K1 chat — that screen is disregarded (Lucas,
      2026-12-10). Same rule as the sell flow: at least 2
      photos to continue. */
  function continueGive() {
    if (givePhotos.length < 2) return;
    setPendingDonatePhotos(givePhotos);
    router.push("/doar");
  }

  async function send(text: string) {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { id: nextId(), role: "user", text: clean }]);
    // Sending always returns to the latest: the user just wrote
    // it and wants to see the reply, even if they had scrolled up
    // to read an old message.
    setNearBottom(true);
    // A give intent shows the photo attach below Boxie's reply
    // in this chat (Lucas, 2026-12-10) — the flow no longer
    // jumps to /doar's K1 chat, which is disregarded. The photos
    // are attached here; Continue hands them to /doar.
    if (isGiveMessage(clean)) {
      setThinking(true);
      const reply = await askBoxie(clean, undefined, lang, user?.id ?? null);
      setThinking(false);
      setMessages((prev) => [...prev, { id: nextId(), role: "boxie", text: reply.text }]);
      setShowGivePhotos(true);
      return;
    }
    // Find mode: the message is a search (or a refinement of one).
    // Merge its filters with the last search, match the catalogue,
    // and show the results as cards — no model call needed. Only
    // real attributes (item, colour, price, condition) count as a
    // search here: bare keywords ("quero doar") or a sell message
    // ("quero vender o meu sofá") fall through to the normal chat.
    if (findMode) {
      const fresh = extractSearchFilters(clean);
      const merged = lastFiltersRef.current
        ? mergeFilters(lastFiltersRef.current, fresh)
        : fresh;
      const strong =
        merged.category != null ||
        merged.color != null ||
        merged.maxPriceCents != null ||
        merged.minPriceCents != null ||
        merged.free === true ||
        merged.condition != null;
      if (strong && !isSellMessage(clean)) {
        lastFiltersRef.current = merged;
        const { exact, relaxed } = findListings(listings, merged, lang);
        const results = exact.length > 0 ? exact : relaxed;
        const replyText =
          exact.length > 0
            ? t("boxie.findFound")
            : relaxed.length > 0
              ? t("boxie.findRelaxed")
              : t("boxie.findNone");
        setThinking(true);
        await new Promise((r) => window.setTimeout(r, 600));
        setThinking(false);
        setMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: "boxie",
            text: replyText,
            resultIds: results.length > 0 ? results.map((l) => l.id) : undefined,
            relaxed: exact.length === 0 && relaxed.length > 0,
          },
        ]);
        return;
      }
      // No search in it — fall through to the normal chat below.
    }
    // A search typed straight into the chat (not via the picker)
    // enters find mode and shows cards, like the picker does.
    if (isSearchQuery(clean) && !isSellMessage(clean)) {
      const filters = extractSearchFilters(clean);
      lastFiltersRef.current = filters;
      setFindMode(true);
      const { exact, relaxed } = findListings(listings, filters, lang);
      const results = exact.length > 0 ? exact : relaxed;
      const replyText =
        exact.length > 0
          ? t("boxie.findFound")
          : relaxed.length > 0
            ? t("boxie.findRelaxed")
            : t("boxie.findNone");
      setThinking(true);
      await new Promise((r) => window.setTimeout(r, 600));
      setThinking(false);
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          role: "boxie",
          text: replyText,
          resultIds: results.length > 0 ? results.map((l) => l.id) : undefined,
          relaxed: exact.length === 0 && relaxed.length > 0,
        },
      ]);
      return;
    }
    setThinking(true);
    // Phase 2: ask the server route, which uses the model when a key
    // is configured and the rules reply otherwise (askBoxie falls
    // back locally if the route is unreachable).
    const reply = await askBoxie(clean, undefined, lang, user?.id ?? null);
    setThinking(false);
    setMessages((prev) => [...prev, { id: nextId(), role: "boxie", text: reply.text }]);
    if (reply.action === "sell") setSellCta(true);
  }

  /** Tapping "Find something": the user posts it, Boxie asks what
      they are looking for, and the next message is a search. */
  function startFind() {
    lastFiltersRef.current = null;
    setFindMode(true);
    setMessages((prev) => [
      ...prev,
      { id: nextId(), role: "user", text: t("boxie.find") },
      { id: nextId(), role: "boxie", text: t("boxie.askWhat") },
    ]);
  }

  /** Start a new conversation: clear the thread (in memory and
      stored) so the welcome screen comes back (Lucas, 2026-12-10). */
  function newChat() {
    setMessages([]);
    setFindMode(false);
    lastFiltersRef.current = null;
    setSellCta(false);
    setGivePhotos([]);
    setShowGivePhotos(false);
    clearBoxieThread(user?.id ?? null);
  }

  // The conversation is kept (Lucas, 2026-12-10): the thread is
  // saved per account and restored on mount, so leaving the chat
  // to open a listing and coming back returns to the conversation,
  // not to the welcome screen. But a fresh start (?find=1 from
  // the sell chat, ?say= from the Home composer) starts from
  // zero — the old thread is not restored, or the new flow would
  // show the whole history. Runs once, before the ?say= /
  // ?find=1 handoffs below build the fresh conversation.
  // (Restoring in an effect, not during render, so the server
  // render and the first client render match — storage is read
  // only after mount.)
  function restoreThread() {
    if (restoredRef.current || !user) return;
    restoredRef.current = true;
    // Fresh start: do not restore the old thread (see above).
    const freshStart =
      searchParams.get("find") === "1" ||
      searchParams.get("give") === "1" ||
      searchParams.get("say") !== null;
    if (!freshStart) {
      const saved = readBoxieThread(user.id);
      if (saved && saved.messages.length > 0) {
      // The stored thread may already carry duplicate ids (saved
      // before the counter fix, when a restore restarted the ids
      // at "m1"): give every message a unique id, keeping the
      // first occurrence's id so its typing animation is not
      // replayed, and continue the counter past the highest id
      // so new messages never collide again (Lucas, 2026-12-10).
      const seen = new Set<string>();
      let maxId = 0;
      const messages = saved.messages.map((m) => {
        const n = Number(m.id.replace(/^m/, ""));
        const num = Number.isFinite(n) ? n : 0;
        maxId = Math.max(maxId, num);
        if (seen.has(m.id)) {
          maxId += 1;
          return { ...m, id: `m${maxId}` };
        }
        seen.add(m.id);
        return m;
      });
      idRef.current = maxId;
      setMessages(messages);
      setFindMode(saved.findMode);
      lastFiltersRef.current = saved.filters;
      setSellCta(saved.sellCta);
      setShowGivePhotos(saved.givePhotos ?? false);
      // Coming back lands on the latest exchange: the scroll
      // effect anchors to the last message sent (see above),
      // even if the user had scrolled up when they left.
      justRestoredRef.current = true;
      }
    }
    setThreadReady(true);
  }

  // The restore reads browser storage (localStorage) after mount
  // and syncs it into state once — the correct use of an effect
  // for external state, and the only way to avoid a hydration
  // mismatch from reading storage during render. (The
  // set-state-in-effect rule does not cover this case.)
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    restoreThread();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Keep the conversation saved, so it survives leaving the chat.
  // Gated on threadReady so the initial empty state never wipes
  // the stored thread before the restore above has run. Filters
  // only change when a search runs, which also appends a message,
  // so the ref is read here without being a dependency.
  useEffect(() => {
    if (!threadReady || !user) return;
    saveBoxieThread(user.id, {
      messages,
      findMode,
      filters: lastFiltersRef.current,
      sellCta,
      givePhotos: showGivePhotos,
    });
  }, [messages, findMode, sellCta, showGivePhotos, threadReady, user]);

  // Message carried over from the Home composer (?say=...).
  useEffect(() => {
    const say = searchParams.get("say");
    if (say && !saidRef.current && user) {
      saidRef.current = true;
      send(say);
      router.replace("/boxie");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, user]);

  // Find handoff from the sell chat (?find=1): start a fresh
  // find conversation (the old thread is not restored — see
  // restoreThread) and ask what the user is looking for. Runs
  // once; the param is then stripped so a refresh does not start
  // it again.
  useEffect(() => {
    const find = searchParams.get("find");
    if (find === "1" && !findStartedRef.current && user) {
      findStartedRef.current = true;
      startFind();
      router.replace("/boxie");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, user]);

  // Give handoff from the sell chat (?give=1): start a fresh
  // give conversation (the old thread is not restored — see
  // restoreThread) — Boxie replies and the photo attach shows
  // below it. Runs once; the param is then stripped so a
  // refresh does not start it again.
  useEffect(() => {
    const give = searchParams.get("give");
    if (give === "1" && !giveStartedRef.current && user) {
      giveStartedRef.current = true;
      void send(t("boxie.give"));
      router.replace("/boxie");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, user]);

  if (authLoading || !user) return null;

  const showWelcome = messages.length === 0 && !thinking;
  /** Index of the newest user message (the Claude-like anchor). */
  const lastUserIdx = messages.reduce(
    (acc, m, i) => (m.role === "user" ? i : acc),
    -1,
  );
  /** Give attach tray summary ("No photos uploaded yet" …). */
  const givePhotoCount =
    givePhotos.length === 0
      ? t("photos.none")
      : givePhotos.length === 1
        ? t("photos.one")
        : t("photos.many", { count: givePhotos.length });

  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-[560px] flex-col px-4">
      {/* Top bar — sticky, so it stays on screen while the
          seller scrolls (Lucas, 2026-12-10). */}
      <div className="glass-regular glass-bar sticky top-0 z-30 -mx-4 flex items-center gap-2 px-4 py-1.5">
        {/* Top-left (Lucas, 2026-12-10): once an option is chosen
            it is a back arrow, not a close — it returns to the
            initial chat with the 3 options. On the welcome itself
            it stays a close (to Home). */}
        {showWelcome ? (
          <Link
            href="/"
            aria-label={t("boxie.close")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink hover:bg-line-subtle"
          >
            <XIcon className="h-5 w-5" />
          </Link>
        ) : (
          <button
            type="button"
            onClick={newChat}
            aria-label={t("common.back")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink hover:bg-line-subtle"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
        )}
        <p className="flex-1 text-center text-headline font-semibold text-ink">
          Boxie
        </p>
        {/* "Nova conversa" (Lucas, 2026-12-10): the thread is kept,
            so starting fresh needs a control — Figma's top bar has
            only a spacer here. Shown only while a conversation is
            open; the welcome keeps the spacer and stays 1:1. */}
        {showWelcome ? (
          <span className="w-11 shrink-0" aria-hidden="true" />
        ) : (
          <button
            type="button"
            onClick={newChat}
            className="shrink-0 rounded-full px-2 py-2 text-[13px] font-medium leading-4 text-ink-secondary hover:bg-surface"
          >
            {t("boxie.newChat")}
          </button>
        )}
      </div>

      {showWelcome ? (
        <>
          {/* Welcome */}
          <div className="flex flex-col items-center gap-6 px-6 pt-14 text-center">
            <BoxieMark size={96} />
            <div>
              <h1 className="text-title-2 font-semibold text-ink">
                {t("boxie.welcomeTitle1")}
                <br />
                {welcomeTitle2}
              </h1>
              <p className="mt-2 text-[13px] leading-[18px] text-ink-secondary">
                {t("boxie.welcomeSub")}
              </p>
            </div>
          </div>

          {/* Picker — pinned above the fixed composer (Lucas,
              2026-12-12): same fix as SellChat's welcome. A
              fixed 140px spacer left the third option hidden
              behind the composer on shorter phones, with no
              bottom padding to scroll it clear; mt-auto makes
              the gap flexible so the three rows always sit
              fully above the pill, and pb-24 keeps them clear
              of it. */}
          <ul className="mt-auto flex flex-col gap-2 pb-24 pt-10">
            {PICKER.map(({ id, labelKey, tile, Icon }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => {
                    // Figma comment: "Sell something" jumps straight to
                    // the photos step (5a) — no typing, no thinking.
                    if (id === "sell") {
                      router.push("/publicar?entry=sell&from=boxie");
                      return;
                    }
                    // "Give something away" posts in the chat
                    // (Lucas, 2026-12-10): Boxie replies and the
                    // photo attach shows below it — the flow no
                    // longer jumps straight to /doar (its K1 chat
                    // screen is disregarded).
                    if (id === "give") {
                      void send(t("boxie.give"));
                      return;
                    }
                    startFind();
                  }}
                  className="flex h-[68px] w-full items-center gap-3 rounded-full border border-line-subtle bg-white/75 py-2 pl-2 pr-3 text-left hover:bg-surface"
                >
                  <span
                    className={`flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full ${tile}`}
                  >
                    <Icon className="h-6 w-6 text-ink" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium leading-5 text-ink">
                      {t(labelKey)}
                    </span>
                    <span className="block truncate text-[13px] leading-[18px] text-ink-secondary">
                      {t("boxie.pickerSub")}
                    </span>
                  </span>
                  <ChevronDownIcon className="h-4 w-4 -rotate-90 text-ink-tertiary" />
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="flex flex-1 flex-col gap-4 px-0 pb-24 pt-8" aria-live="polite">
          {messages.map((m, i) => {
            if (m.role === "user") {
              return (
                <p
                  key={m.id}
                  ref={i === lastUserIdx ? lastUserMsgRef : undefined}
                  className="ml-auto max-w-[280px] scroll-mt-[72px] rounded-[20px] rounded-br-[4px] bg-surface px-4 py-2 text-sm leading-5 text-ink"
                >
                  {m.text}
                </p>
              );
            }
            const cards = (m.resultIds ?? [])
              .map((id) => listingsById.get(id))
              .filter((l): l is Listing => Boolean(l));
            return (
              <div key={m.id} className="flex flex-col gap-2">
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface">
                    <BoxieMark size={15} />
                  </span>
                  <TypingMessage
                    text={m.text}
                    className="max-w-[280px] whitespace-pre-line text-sm leading-5 text-ink"
                  />
                </div>
                {cards.length > 0 && (
                  <ul className="flex flex-col gap-2 pl-10">
                    {cards.map((l, i) => (
                      <li key={l.id}>
                        <Link
                          href={`/anuncio/${l.id}`}
                          className="flex items-center gap-3 rounded-[20px] border border-line-subtle bg-white p-2.5 text-left hover:bg-surface"
                        >
                          <Image
                            src={l.image}
                            alt={l.imageAlt}
                            width={72}
                            height={72}
                            unoptimized={l.image.startsWith("data:")}
                            className="h-[72px] w-[72px] shrink-0 rounded-2xl object-cover"
                            priority={i === 0}
                            loading={i === 0 ? "eager" : "lazy"}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[15px] font-medium leading-5 text-ink">
                              {l.title}
                            </span>
                            <span className="block text-[13px] leading-[18px] text-ink-secondary">
                              {formatPrice(l.priceCents)} · {l.location}
                            </span>
                            <span className="block text-[13px] leading-[18px] text-ink-secondary">
                              {l.status}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
          {/* Give photo attach (Lucas, 2026-12-10): after Boxie's
              reply to a give intent, the attach shows here in the
              chat — the same PhotoAttachCard as the sell flow
              (the armchair tile is gone), with the ActionTray
              below it. */}
          {showGivePhotos && (
            <div className="flex flex-col gap-4">
              <PhotoAttachCard
                photos={givePhotos}
                onPhotosChange={setGivePhotos}
                onTakePhoto={openCamera}
                fileRef={fileRef}
                cameraFileRef={cameraFileRef}
                maxPhotos={MAX_GIVE_PHOTOS}
              />
              {cameraError && (
                <p role="alert" className="text-sm font-medium text-red-800">
                  {cameraError}
                </p>
              )}
            </div>
          )}
          {sellCta && !thinking && (
            <button
              type="button"
              onClick={() => router.push("/publicar?entry=sell&from=boxie")}
              className="bg-ink transition-colors hover:bg-ink/90 flex h-[50px] w-full items-center justify-center rounded-full px-5 text-body font-semibold text-white"
            >
              {t("boxie.addPhotos")}
            </button>
          )}
          {thinking && (
            <div className="flex items-center gap-2">
              <BoxieMark size={15} />
              <p className="text-sm leading-5 text-ink-secondary">
                {t("boxie.thinking")}
              </p>
            </div>
          )}
          <div ref={bottomRef} aria-hidden="true" />
          {/* Bottom spacer (Claude-like anchor, Lucas, 2026-12-10):
              the page must be tall enough for the anchor to scroll
              the newest user message to the top — for a short
              conversation there is otherwise nothing to scroll and
              the old messages stay visible above the new one. The
              spacer is empty space below the last message; the
              fixed composer stays on screen above it. */}
          <div aria-hidden="true" className="h-[80dvh] shrink-0" />
        </div>
      )}

      {/* Jump to the latest (Claude-like): shown while the user
          has scrolled up to read an old message. Returns to the
          anchor — the newest user message at the top, reply
          below it. */}
      {!nearBottom && messages.length > 0 && (
        <button
          type="button"
          onClick={() => {
            setNearBottom(true);
            if (lastUserMsgRef.current) {
              lastUserMsgRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
            } else {
              bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
            }
          }}
          aria-label={t("boxie.jumpToLatest")}
          className="fixed bottom-28 right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-[0_8px_20px_rgba(42,33,27,0.15)] hover:bg-surface"
        >
          <ChevronDownIcon className="h-5 w-5" />
        </button>
      )}

      {/* Composer fixed to the viewport bottom (Claude-like, Lucas,
          2026-12-10): it stays visible while the user scrolls up
          to read old messages. The shared Composer's "floating"
          variant is absolute (it scrolls away with the page), so
          this chat pins it here instead; the size and position
          match the floating one (358px, 24px from the bottom).
          While the give attach is showing, the ActionTray takes
          its place (photo count + Continue + the attach menu). */}
      {showGivePhotos ? (
        <ActionTray
          summary={givePhotoCount}
          onContinue={continueGive}
          continueDisabled={givePhotos.length < 2}
          onComposerSend={send}
          onTakePhoto={handleTakePhoto}
          onAddFromGallery={() => fileRef.current?.click()}
        />
      ) : (
        <div className="fixed bottom-6 left-1/2 z-40 w-[calc(100%-32px)] max-w-[358px] -translate-x-1/2">
          <Composer onSend={send} />
        </div>
      )}
      {cameraOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("photos.take")}
          className="fixed inset-0 z-50 flex flex-col bg-white"
        >
          <div className="flex items-center justify-between px-4 py-3">
            <button
              type="button"
              onClick={stopCamera}
              aria-label={t("photos.closeCamera")}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink"
            >
              <XIcon className="h-5 w-5" />
            </button>
            <span className="w-11" aria-hidden="true" />
          </div>
          <video
            ref={videoRef}
            playsInline
            muted
            className="min-h-0 w-full flex-1 object-cover"
          />
          <div className="flex items-center justify-center py-6">
            <button
              type="button"
              onClick={capturePhoto}
              disabled={cameraStarting}
              aria-label={t("photos.take")}
              className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-ink bg-white disabled:opacity-40"
            >
              <CameraIcon className="h-7 w-7 text-ink" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BoxiePage() {
  const { t } = useLanguage();
  return (
    <Suspense fallback={<p className="py-16 text-center">{t("boxie.loading")}</p>}>
      <BoxieChat />
    </Suspense>
  );
}
