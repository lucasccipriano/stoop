"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

/**
 * Typewriter reveal for Boxie replies (boxie chat, SellChat, the
 * sell-assistant thread in SellReview). A reply used to appear all
 * at once, which read as truncated; now it is revealed word by
 * word, as if Boxie is writing it.
 *
 * - One tick every ~45ms, 1 word per tick; replies over ~120 words
 *   reveal 2 per tick, so long replies still finish in ~3–5s.
 * - A blinking block cursor (.typing-cursor in globals.css) sits
 *   at the end of the text while it is being written.
 * - Clicking/tapping the message shows the full text at once.
 * - The animation runs once, on mount: parents key by stable
 *   message id, and the text never changes for a mounted message,
 *   so a re-render never restarts it.
 * - prefers-reduced-motion shows the full text immediately (no
 *   animation, no cursor).
 * - While typing, the message is kept in view — but only when the
 *   user was already near the bottom, so it never fights a manual
 *   scroll up.
 * - Screen readers get the full text once, not a fragment per
 *   tick: the visible typing is aria-hidden and the full text sits
 *   in a visually-hidden span (the thread's aria-live="polite"
 *   announces it on arrival, as before).
 * - `onDone` fires once when the reveal finishes (or at once
 *   under prefers-reduced-motion, where the full text shows
 *   immediately) — callers use it to stage what comes next, e.g.
 *   the photos step fades its options in after Boxie's message
 *   is written.
 */
const TICK_MS = 45;
const LONG_MESSAGE_WORDS = 120;

function wordsPerTick(wordCount: number): number {
  return wordCount > LONG_MESSAGE_WORDS ? 2 : 1;
}

/** How long the reveal of `text` takes, in ms — callers use it to
    time follow-ups after the typing (e.g. SellChat's advance). */
export function typingDurationMs(text: string): number {
  const words = (text.match(/\S+/g) ?? []).length;
  return Math.ceil(words / wordsPerTick(words)) * TICK_MS;
}

// Layout effect on the client only — avoids the SSR warning for
// useLayoutEffect while still setting the first word before paint.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function TypingMessage({
  text,
  className,
  onDone,
}: {
  text: string;
  className?: string;
  /** Called once when the reveal finishes. */
  onDone?: () => void;
}) {
  // Tokens keep their trailing whitespace, so line breaks in the
  // reply survive the reveal (Boxie replies use \n, e.g. search
  // results). Split once: the text never changes for a mounted
  // message.
  const tokens = useMemo(() => text.match(/\S+\s*/g) ?? [], [text]);
  const total = tokens.length;
  const perTick = wordsPerTick(total);
  const [shown, setShown] = useState(0);
  const done = shown >= total;
  const elRef = useRef<HTMLParagraphElement>(null);
  // `onDone` fires once, when the reveal finishes. The guard
  // stops a new inline prop from re-firing it on a later render.
  const doneCalledRef = useRef(false);
  useEffect(() => {
    if (done && !doneCalledRef.current) {
      doneCalledRef.current = true;
      onDone?.();
    }
  }, [done, onDone]);

  useIsomorphicLayoutEffect(() => {
    if (total === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(total);
      return;
    }
    // First word on the same frame as the mount — no empty flash —
    // then one tick at a time.
    setShown(1);
    const id = window.setInterval(() => {
      setShown((prev) => {
        const next = Math.min(total, prev + perTick);
        if (next >= total) window.clearInterval(id);
        return next;
      });
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, []);

  // Keep the message in view while it grows — only when the user
  // was already near the bottom, so a manual scroll up is respected.
  // block: "nearest" scrolls only the minimum, and only when the
  // growing message is actually out of view.
  useEffect(() => {
    if (done || shown === 0) return;
    const el = elRef.current;
    if (!el) return;
    const nearBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 160;
    if (nearBottom) el.scrollIntoView({ behavior: "auto", block: "nearest" });
  }, [shown, done]);

  return (
    <p ref={elRef} className={className} onClick={() => setShown(total)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {tokens.slice(0, shown).join("")}
        {!done && <span aria-hidden="true" className="typing-cursor" />}
      </span>
    </p>
  );
}
