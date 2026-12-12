import { useCallback, useEffect, useRef } from "react";

/**
 * TEMP-DEBUG (2026-12-11): live counters from inside the hook,
 * read by the temporary debug overlay in RealChatThread and
 * the /anchor-test repro page while the anchoring failure is
 * diagnosed on device. Removed once the follow is verified.
 */
export const anchorDebug = {
  stick: true,
  distance: -1,
  follows: 0,
  lastBehavior: "",
  roJumps: 0,
  scrollEvents: 0,
};

/**
 * Bottom anchoring for a chat thread (Lucas, 2026-12-11): the
 * view follows the latest message — it opens on the latest
 * message and scrolls to each new one — but only while the
 * user is at the bottom. Scrolling up to read history unpins
 * the view, so an arriving message never yanks the reader
 * down; scrolling back to the bottom re-pins it. The caller
 * pins explicitly when the user sends a message (their own
 * message must always come into view) via `pin()`.
 *
 * The page scrolls the window (the composer is fixed), so the
 * pin state is the distance from the document's bottom.
 */
export function useBottomAnchor() {
  const ref = useRef<HTMLDivElement>(null);
  const stick = useRef(true);

  useEffect(() => {
    // Direction-aware pin (Lucas, 2026-12-11: the view still did
    // not follow Boxie's replies). The follow scroll itself fires
    // scroll events while it animates toward the bottom, and a
    // distance-only check read those mid-animation positions as
    // "the user scrolled away" (>240px from the bottom at the
    // start of the sweep) and unpinned — so the next message,
    // arriving mid-sweep, no longer scrolled into view. Now:
    // moving DOWN (our follow, or the user scrolling back) never
    // unpins, and re-pins inside 240px; only an UPWARD move that
    // ends clearly away from the bottom (>96px) unpins.
    let lastY = window.scrollY;
    function onScroll() {
      const el = document.documentElement;
      const y = window.scrollY;
      const distance = el.scrollHeight - y - window.innerHeight;
      if (y < lastY - 2) {
        if (distance > 96) stick.current = false;
      } else if (distance <= 240) {
        stick.current = true;
      }
      lastY = y;
      anchorDebug.stick = stick.current;
      anchorDebug.distance = Math.round(distance);
      anchorDebug.scrollEvents += 1;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Growth re-follow (Lucas, 2026-12-11: the anchoring still
  // failed after the direction fix). The open jump lands, and
  // THEN the page grows: the item card's photo loads and its
  // price line appears when the listing resolves, the presence
  // sub-line swaps in — each pushes the latest message back
  // under the fixed composer, and no new message arrives to
  // trigger another follow. While pinned, any growth of the
  // document now re-jumps to the bottom at once. Scrolling
  // does not resize the body, so this cannot loop.
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (stick.current) {
        anchorDebug.roJumps += 1;
        ref.current?.scrollIntoView({ behavior: "auto", block: "end" });
      }
    });
    ro.observe(document.body);
    return () => ro.disconnect();
  }, []);

  const follow = useCallback((behavior: ScrollBehavior = "smooth") => {
    const el = ref.current;
    if (!el) return;
    anchorDebug.follows += 1;
    anchorDebug.lastBehavior = behavior;
    el.scrollIntoView({ behavior, block: "end" });
    if (behavior === "auto") {
      // The open jump runs again on the next frame and once
      // more after a beat (Lucas, 2026-12-11: the chat still
      // opened at the top): the first pass can land short when
      // the thread's images or the picker's layout settle after
      // the effect, and a conversation must open ON its latest
      // message, not near it.
      requestAnimationFrame(() => {
        ref.current?.scrollIntoView({ behavior: "auto", block: "end" });
      });
      window.setTimeout(() => {
        if (stick.current) {
          ref.current?.scrollIntoView({ behavior: "auto", block: "end" });
        }
      }, 250);
    }
  }, []);

  const pin = useCallback(() => {
    stick.current = true;
    anchorDebug.stick = true;
  }, []);

  const isPinned = useCallback(() => stick.current, []);

  return { ref, follow, pin, isPinned };
}
