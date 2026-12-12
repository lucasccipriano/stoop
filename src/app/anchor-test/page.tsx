"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import Composer from "@/components/Composer";
import { anchorDebug, useBottomAnchor } from "@/lib/use-bottom-anchor";

/**
 * TEMP-DEBUG (2026-12-11): a faithful in-app reproduction of
 * the real chat thread for diagnosing the bottom-anchoring
 * failure on device — same layout (RootLayout's main + bottom
 * nav), same hook, same anchor-effect logic as RealChatThread,
 * same Composer, with the listing resolving late (900ms) like
 * the Supabase catalogue does. The readout shows the live
 * scroll metrics and the hook's counters. Deleted once the
 * anchoring is verified.
 */

type Msg = { text: string; mine?: boolean };

const SEED: Msg[] = [
  { text: "Qual tamanho?", mine: true },
  { text: "It's 55 × 45 × 40 cm." },
  { text: "aceita oferta?", mine: true },
  { text: "I'll pass your offer to Lucas — they'll reply here." },
  { text: "qual cor?", mine: true },
  {
    text: "I don't know that one — I'll notify Lucas Cipriano and they'll reply here.",
  },
];

export default function AnchorTestPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [price, setPrice] = useState("");
  const { ref: bottomRef, follow, pin, isPinned } = useBottomAnchor();
  const hadMessages = useRef(false);

  // Simulated async load (300ms) + late listing resolve (900ms).
  useEffect(() => {
    const a = setTimeout(() => setMessages(SEED), 300);
    const b = setTimeout(() => setPrice("€77 · Available"), 900);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []);

  // Same anchor effect as RealChatThread.
  useEffect(() => {
    if (messages.length === 0) return;
    const last = messages[messages.length - 1];
    if (last.mine) pin();
    if (!isPinned()) {
      hadMessages.current = true;
      return;
    }
    follow(hadMessages.current ? "smooth" : "auto");
    hadMessages.current = true;
  }, [messages, pin, isPinned, follow]);

  function send(text: string) {
    setMessages((prev) => [...prev, { text, mine: true }]);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { text: "It's in very good condition, barely used." },
      ]);
    }, 500);
  }

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col px-4">
      <Readout />
      <div className="sticky top-0 z-30 -mx-4 flex h-14 items-center gap-2 bg-page px-4 py-1.5">
        <p className="text-sm font-semibold">Anchor test — Lucas Cipriano</p>
      </div>
      <div className="mt-2 rounded-2xl border border-line bg-white p-3">
        <div className="flex items-center gap-3">
          <span className="h-14 w-14 shrink-0 rounded-lg bg-tile-blush" />
          <div className="min-w-0">
            <p className="truncate text-sm">Oak Nightstand with 2 Drawers</p>
            {price && (
              <p className="mt-1 text-sm text-ink-secondary">{price}</p>
            )}
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <span className="flex-1 rounded-full bg-surface px-4 py-2 text-center text-sm font-semibold">
            Make an offer
          </span>
          <span className="flex-1 rounded-full bg-ink px-4 py-2 text-center text-sm font-semibold text-white">
            Reserve now
          </span>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 pb-24" aria-live="polite">
        {messages.map((m, i) =>
          m.mine ? (
            <div key={i} className="flex flex-col items-end gap-1">
              <p className="max-w-[280px] rounded-[20px] rounded-br-[4px] bg-surface px-4 py-2 text-sm leading-5 text-ink">
                {m.text}
              </p>
            </div>
          ) : (
            <div key={i} className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tile-peach text-xs">
                B
              </span>
              <p className="max-w-[280px] whitespace-pre-line text-sm leading-5 text-ink">
                {m.text}
              </p>
            </div>
          ),
        )}
        <div ref={bottomRef} aria-hidden="true" />
      </div>

      <div className="fixed inset-x-0 bottom-24 z-40 mx-auto w-full max-w-[560px] px-4">
        <Composer
          placeholder="Write a message..."
          showAttach={false}
          variant="conversation"
          fullWidth
          onSend={send}
        />
      </div>
    </div>
  );
}

function Readout() {
  const [, force] = useReducer((x: number) => x + 1, 0);
  useEffect(() => {
    const id = setInterval(force, 300);
    return () => clearInterval(id);
  }, []);
  if (typeof window === "undefined") return null;
  const el = document.documentElement;
  const max = el.scrollHeight - window.innerHeight;
  const msgs = document.querySelectorAll("[aria-live] > div, [aria-live] > p");
  const last = msgs.length
    ? (msgs[msgs.length - 1] as HTMLElement)
    : null;
  let vis = "n/a";
  const pill = document.querySelector(".composer form");
  if (last && pill) {
    const r = last.getBoundingClientRect();
    const c = pill.getBoundingClientRect();
    vis = `lastBottom=${Math.round(r.bottom)} composerTop=${Math.round(c.top)} above=${r.bottom <= c.top}`;
  }
  return (
    <div className="fixed left-2 top-16 z-[60] whitespace-pre rounded bg-black/80 px-2 py-1 font-mono text-[10px] leading-4 text-green-400">
      {`y=${Math.round(window.scrollY)} max=${Math.round(max)} dist=${Math.round(max - window.scrollY)}\nstick=${anchorDebug.stick} follows=${anchorDebug.follows}(${anchorDebug.lastBehavior}) ro=${anchorDebug.roJumps} sev=${anchorDebug.scrollEvents}\n${vis}`}
    </div>
  );
}
