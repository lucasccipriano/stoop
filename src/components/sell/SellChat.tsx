"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Composer from "@/components/Composer";
import TypingMessage, { typingDurationMs } from "@/components/chat/TypingMessage";
import { useLanguage } from "@/context/LanguageContext";
import { useFirstName } from "@/lib/use-first-name";
import { askSellAssistant } from "@/lib/boxie-sell-assistant";
import type { SellDraft } from "@/lib/sell-draft";
import type { SellPatch } from "@/lib/sell-patch";
import {
  BoxieMark,
  ChevronDownIcon,
  HeartIcon,
  SearchIcon,
  TagIcon,
  XIcon,
} from "@/components/icons";

/**
 * Sell flow chat (2a Boxie 83:10016, 3a User typng 83:10030,
 * 4a Boxie thinking 83:10044).
 *
 * Two entries (Figma comments, see DECISIONS.md):
 * - Tapping "Sell something" jumps straight to the photos step
 *   (5a), as Figma's comment says — Lucas, 2026-12-10: the tap
 *   goes directly to the photos page, where Boxie's message
 *   types out and the photo options fade in after.
 * - Tapping "Find something" jumps straight to the Boxie search
 *   (/boxie?find=1, in find mode) — like "sell" jumps to the
 *   photos step. Posting it here first and routing after the
 *   reply wiped the thread: /boxie mounts a fresh, empty chat,
 *   so the messages the user just saw vanished (Lucas, 2026-12-10).
 * - Tapping "Give something away" posts it as the user's message
 *   and Boxie answers it like a typed message, then the flow
 *   routes to the donate flow (/doar, Figma K); anything else
 *   ("Quantos graus está em Lisboa?") gets a reply that Boxie
 *   has no information about that, and the picker with the
 *   features shows again instead of the photos step.
 */
type Msg = { id: string; role: "user" | "boxie"; text: string };

const PICKER_IDS = ["sell", "find", "give"] as const;

const PICKER_TILES: Record<string, string> = {
  sell: "bg-accent-soft",
  find: "bg-info-bg",
  give: "bg-success-bg",
};

const PICKER_ICONS = {
  sell: TagIcon,
  find: SearchIcon,
  give: HeartIcon,
} as const;

const PICKER_KEYS: Record<string, "boxie.sell" | "boxie.find" | "boxie.give"> =
  {
    sell: "boxie.sell",
    find: "boxie.find",
    give: "boxie.give",
  };

export default function SellChat({
  initialSay,
  draft,
  onDraftPatch,
  onIntent,
}: {
  /** Message carried over from the Home composer (?say=...). */
  initialSay?: string | null;
  /** The draft so far (the default draft here) — the assistant
      answers from it and may patch it, e.g. when the seller says
      "it's a desk, good condition". */
  draft: SellDraft;
  /** Apply a draft change the assistant proposed. */
  onDraftPatch: (patch: SellPatch) => void;
  /** Typed intent, after Boxie's reply — or a sell tap, which
      goes straight to the photos step (5a). */
  onIntent: (intent: string) => void;
}) {
  const { t, lang } = useLanguage();
  const router = useRouter();
  const { firstName, loggedIn } = useFirstName();
  // Same greeting rule as /boxie: the logged-in user's first name,
  // the Figma demo "Marta" only for guests (/publicar is not gated),
  // no name at all for a logged-in user without one on file.
  const welcomeTitle2 = !loggedIn
    ? t("boxie.welcomeTitle2", { name: "Marta" })
    : firstName
      ? t("boxie.welcomeTitle2", { name: firstName })
      : t("boxie.welcomeTitle2NoName");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [thinking, setThinking] = useState(false);
  // The picker (the features) shows in the welcome and again
  // after any reply that is not a sell intent.
  const [showPicker, setShowPicker] = useState(true);
  // The chips below a reply only appear once Boxie's message has
  // finished typing (Lucas, 2026-12-10) — they used to mount with
  // the reply and fade in alongside it.
  const [pickerReady, setPickerReady] = useState(false);
  // The last Boxie message is the one whose typing the chips wait
  // for; earlier replies already finished.
  const lastBoxieId = [...messages]
    .reverse()
    .find((m) => m.role === "boxie")?.id;
  const saidRef = useRef(false);
  const advanceRef = useRef<number | null>(null);
  // Stable message ids: TypingMessage keys on them, so a re-render
  // never restarts a reply's typing animation.
  const idRef = useRef(0);
  const nextId = () => `m${++idRef.current}`;
  const bottomRef = useRef<HTMLDivElement>(null);

  // Keep the latest message just above the composer (same pattern
  // as the João conversation); TypingMessage keeps following while
  // a reply is being written.
  useEffect(() => {
    if (messages.length === 0) return;
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, thinking]);

  useEffect(() => {
    return () => {
      if (advanceRef.current) window.clearTimeout(advanceRef.current);
    };
  }, []);

  async function send(text: string) {
    const clean = text.trim();
    if (!clean || thinking) return;
    setPickerReady(false);
    setMessages((prev) => [...prev, { id: nextId(), role: "user", text: clean }]);
    setThinking(true);
    // The sell assistant answers from the draft and can change it
    // ("it's a desk", "good condition"); without a key or a model
    // reply it falls back to the rules reply, and if the call
    // itself fails the old canned line still shows. The thread so
    // far goes along, so follow-ups refer to what was said.
    const result = await askSellAssistant(
      clean,
      draft,
      messages.map((m) => ({
        role: (m.role === "user" ? "user" : "assistant") as
          | "user"
          | "assistant",
        content: m.text,
      })),
      lang,
    );
    // The patch is applied immediately — only the reply TEXT is
    // revealed slowly by TypingMessage.
    if (result?.patch) onDraftPatch(result.patch);
    setThinking(false);
    // Route on the intent the model or the classifier found.
    const intent = result?.intent ?? "sell";
    // Sell: the reply IS the photos-step message ("Boa! Envia
    // as fotos…") — appending it here would show the same
    // message twice, once in the chat and once on the photos
    // page, before the attach component. So a sell intent
    // advances without a chat reply: the message appears once,
    // on the photos page, together with the photo options
    // (Lucas, 2026-12-10). The assistant call still runs, so
    // the intent and any patch (e.g. the condition) are kept.
    if (intent === "sell") {
      setShowPicker(false);
      onIntent(clean);
      return;
    }
    const replyText = result?.reply ?? t("sell.great");
    setMessages((prev) => [
      ...prev,
      {
        id: nextId(),
        role: "boxie",
        text: replyText,
      },
    ]);
    // Route on the intent, after the typing has finished (the old
    // fixed 1400ms cut long replies off mid-sentence). Find goes to
    // the Boxie search; give goes to the Boxie chat
    // (/boxie?give=1, reply + photo attach); a greeting or
    // anything else stays here and shows the features again.
    const wait = Math.max(1400, typingDurationMs(replyText) + 800);
    if (intent === "find") {
      setShowPicker(false);
      // Carry the find intent across: /boxie?find=1 opens in find
      // mode and asks what the user is looking for, instead of
      // landing on an empty welcome that wipes the thread the
      // user just saw (Lucas, 2026-12-10).
      advanceRef.current = window.setTimeout(
        () => router.push("/boxie?find=1"),
        wait,
      );
    } else if (intent === "give") {
      setShowPicker(false);
      // A typed give goes to the Boxie chat too (Lucas,
      // 2026-12-10): /boxie?give=1 starts a fresh give there —
      // reply + photo attach — instead of /doar's K1 chat.
      advanceRef.current = window.setTimeout(
        () => router.push("/boxie?give=1"),
        wait,
      );
    } else {
      setShowPicker(true);
    }
  }

  useEffect(() => {
    if (initialSay && !saidRef.current) {
      saidRef.current = true;
      send(initialSay);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSay]);

  const showWelcome = messages.length === 0 && !thinking;

  // The picker entries, with translated titles (the tapped title
  // is posted as the user's message, so it reads in their language).
  const pickerEntries = PICKER_IDS.map((id) => ({
    id,
    title: t(PICKER_KEYS[id]),
    tile: PICKER_TILES[id],
    Icon: PICKER_ICONS[id],
  }));

  // Tapping "Sell something" jumps straight to the photos step
  // (Figma 5a): no assistant call, no reply in the chat — the
  // photos step types Boxie's message and fades the options in
  // after (Lucas, 2026-12-10). The tap still lands on the
  // photos page with the tapped option as the intent, so the
  // history there shows "Vender algo" as the user's message.
  // Tapping "Find something" jumps straight to the Boxie search
  // (/boxie?find=1, in find mode): posting it here first and
  // routing after the reply wiped the thread, because /boxie
  // mounts a fresh, empty chat (Lucas, 2026-12-10). "Give
  // something away" jumps straight to the Boxie chat
  // (/boxie?give=1) for the same reason: Boxie replies there
  // and the photo attach shows below it.
  function pick(id: string) {
    const entry = pickerEntries.find((p) => p.id === id);
    if (!entry) return;
    if (entry.id === "sell") {
      onIntent(entry.title);
      return;
    }
    if (entry.id === "find") {
      router.push("/boxie?find=1");
      return;
    }
    router.push("/boxie?give=1");
  }

  // The features, shown in the welcome and again after any reply
  // that is not a sell intent. Two forms (Lucas, 2026-12-09):
  // - the welcome shows the 68px rows Figma draws (1c);
  // - once the conversation has started with a Boxie presentation
  //   (a greeting, or an out-of-context reply that re-presents the
  //   features), the options appear as chips below her message —
  //   24px below it (the thread's bottom padding is pb-6 when the
  //   picker shows, and the thread does NOT stretch — flex-1 would
  //   push the chips to the bottom of the screen instead).
  // Chips carry the label only — the shared subtitle ("Snap it,
  // I'll write the post") is dropped there.
  const pickerRows = (
    <ul className="flex flex-col gap-2">
      {pickerEntries.map(({ id, title, tile, Icon }) => (
        <li key={id}>
          <button
            type="button"
            onClick={() => pick(id)}
            className="flex h-[68px] w-full items-center gap-3 rounded-full border border-line-subtle bg-white/75 py-2 pl-2 pr-3 text-left hover:bg-surface"
          >
            <span
              className={`flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full ${tile}`}
            >
              <Icon className="h-6 w-6 text-ink" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-medium leading-5 text-ink">
                {title}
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
  );

  const pickerChips = (
    <ul className="flex flex-wrap gap-2">
      {pickerEntries.map(({ id, title, tile, Icon }) => (
        <li key={id}>
          <button
            type="button"
            onClick={() => pick(id)}
            className="flex h-9 items-center gap-2 rounded-full border border-line bg-white pl-1.5 pr-3 text-[13px] font-medium text-ink hover:border-ink hover:bg-surface"
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${tile}`}
            >
              <Icon className="h-4 w-4 text-ink" />
            </span>
            {title}
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-[560px] flex-col px-4">
      {/* Top bar — sticky, so it stays on screen while the
          seller scrolls (Lucas, 2026-12-10). */}
      <div className="glass-regular glass-bar sticky top-0 z-30 -mx-4 flex items-center gap-2 px-4 py-1.5">
        <Link
          href="/"
          aria-label={t("boxie.close")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink hover:bg-line-subtle"
        >
          <XIcon className="h-5 w-5" />
        </Link>
        <p className="flex-1 text-center text-headline font-semibold text-ink">
          Boxie
        </p>
        <span className="w-11 shrink-0" aria-hidden="true" />
      </div>

      {showWelcome ? (
        <>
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

          {/* Picker pinned above the floating composer (Lucas,
              2026-12-12): a fixed 140px spacer left the third
              option hidden behind the composer on shorter
              phones, with no bottom padding to scroll it clear.
              mt-auto makes the gap flexible so the three rows
              always sit fully above the pill, and pb-24 (the
              thread's own clearance) keeps them clear of the
              52px composer at bottom-6; on very short screens
              the page scrolls and the padding still clears it. */}
          <div className="mt-auto pb-24 pt-10">{pickerRows}</div>
        </>
      ) : (
        <>
        <div
          className={
            showPicker
              ? "flex flex-col gap-4 px-0 pb-6 pt-8"
              : "flex flex-1 flex-col gap-4 px-0 pb-24 pt-8"
          }
          aria-live="polite"
        >
          {messages.map((m) =>
            m.role === "user" ? (
              <p
                key={m.id}
                className="ml-auto max-w-[280px] rounded-[20px] rounded-br-[4px] bg-surface px-4 py-2 text-sm leading-5 text-ink"
              >
                {m.text}
              </p>
            ) : (
              <div key={m.id} className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center">
                  <BoxieMark size={15} />
                </span>
                <TypingMessage
                  text={m.text}
                  onDone={
                    m.id === lastBoxieId
                      ? () => setPickerReady(true)
                      : undefined
                  }
                  className="max-w-[280px] text-base font-medium leading-[22px] text-ink"
                />
              </div>
            ),
          )}
          {thinking && (
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center">
                <BoxieMark size={15} />
              </span>
              <p className="flex items-center gap-1 text-sm leading-5 text-ink-secondary">
                {t("boxie.thinking")}
                <span aria-hidden="true" className="flex gap-0.5">
                  <span className="boxie-dot h-1 w-1 rounded-full bg-ink-secondary" />
                  <span className="boxie-dot h-1 w-1 rounded-full bg-ink-secondary" />
                  <span className="boxie-dot h-1 w-1 rounded-full bg-ink-secondary" />
                </span>
              </p>
            </div>
          )}
          <div ref={bottomRef} aria-hidden="true" />
        </div>
          {showPicker && pickerReady && (
            <div className="fade-in pb-24">{pickerChips}</div>
          )}
        </>
      )}

      <Composer floating onSend={send} />
    </div>
  );
}
