"use client";

import { use, useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { getListingById } from "@/data/listings";
import { askBoxie } from "@/lib/boxie-client";
import { useLanguage } from "@/context/LanguageContext";
import { useRequireAuth } from "@/lib/use-require-auth";
import { useBottomAnchor } from "@/lib/use-bottom-anchor";
import { formatPrice } from "@/lib/format";
import RealChatThread from "@/components/RealChatThread";
import {
  EMPTY_PICKUP,
  loadPickup,
  savePickup,
  sellerConfirms,
  statusForPickup,
  type PickupState,
} from "@/lib/pickup";
import { accountKey } from "@/lib/account-storage";
import Composer from "@/components/Composer";
import TypingMessage from "@/components/chat/TypingMessage";
import {
  ArrowLeftIcon,
  BoxieMark,
  EllipsisVerticalIcon,
  SparklesIcon,
} from "@/components/icons";

/**
 * Conversation (2d node 67:1475 → 3d 67:1491 → 4d 67:1518 → 5e 67:1545
 * → 5e-alt 67:1572) with João Pedro about the TONSTAD desk.
 *
 * Boxie phase 3 lives here: the pickup is a real state machine
 * (see src/lib/pickup.ts) — the buyer proposes slots, the seller
 * confirms one of them, the listing becomes Reserved, Boxie posts
 * a reminder when the conversation is reopened, and the buyer
 * confirms the pickup happened, which marks the listing
 * Collected and closes the thread. The seller is simulated (no
 * real seller, no server): they confirm the first proposed slot.
 * Thread + pickup state persist in localStorage per conversation,
 * so a refresh keeps the pickup and the item card status.
 *
 * Figma copy kept verbatim, including the typo "Maker an offer" (2d).
 * Selected-chip style differs per screen in Figma (contradiction, see
 * below): 4d draws it ink with white text, 32px, no border, and the
 * enabled Confirm olive #5F6B4C; the 5e screens draw it peach with a
 * terracotta border, 32px — the same as the component doc. Each screen
 * is faithful to itself until Lucas picks the canonical style.
 * "Sending" (5e) has no spinner in Figma — only the item card and the
 * AI tag dim to 35% while Boxie's confirmation arrives at full
 * opacity; in the 5e variant the whole old thread dims too once the
 * seller replies. The chips stay visible (dimmed) after Confirm.
 */
const SLOTS = [
  "Sat 21 · 09:00–11:00",
  "Sat 21 · 11:00–13:00",
  "Sat 21 · 15:00–17:00",
  "Sun 22 · 09:00–11:00",
  "Sun 22 · 15:00–17:00",
];

type Msg = { role: "user" | "boxie" | "seller"; text: string };

interface SavedChat {
  stage: number;
  messages: Msg[];
}

/**
 * The thread lives in localStorage per account (Lucas, 2026-12-10):
 * each account has its own conversation with João instead of
 * inheriting the first account's messages and pickup state. The
 * legacy shared key ("stoops:chat-joao") is left on disk, unread.
 */
function loadChat(userId: string | null): SavedChat {
  try {
    const raw = window.localStorage.getItem(accountKey(userId, "chat-joao"));
    if (!raw) return { stage: 0, messages: [] };
    const data = JSON.parse(raw) as Partial<SavedChat>;
    return {
      stage:
        typeof data.stage === "number" && data.stage >= 0 && data.stage <= 4
          ? data.stage
          : 0,
      messages: Array.isArray(data.messages) ? data.messages : [],
    };
  } catch {
    return { stage: 0, messages: [] };
  }
}

function saveChat(
  userId: string | null,
  stage: number,
  messages: Msg[],
): void {
  try {
    window.localStorage.setItem(
      accountKey(userId, "chat-joao"),
      JSON.stringify({ stage, messages }),
    );
  } catch {
    // Same as pickup storage: the thread still works this session.
  }
}

export default function ConversaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { t, lang } = useLanguage();
  const { loading: authLoading, user } = useRequireAuth();
  const userId = user?.id ?? null;
  // Stages: 0 empty, 1 picking slots, 2 proposed (waiting seller),
  // 3 confirmed, 4 completed (collected).
  const [stage, setStage] = useState(0);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [pickup, setPickup] = useState<PickupState>(EMPTY_PICKUP);
  const [selected, setSelected] = useState<string[]>([]);
  // The demo thread below only runs for "joao": the guard keeps
  // the localStorage load/save from touching the demo state when
  // this page renders a real conversation instead.
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  if (id === "joao" && !authLoading && loadedFor !== (userId ?? "guest")) {
    const saved = loadChat(userId);
    setLoadedFor(userId ?? "guest");
    setStage(saved.stage);
    setMessages(saved.messages);
    setPickup(loadPickup("joao", userId));
  }

  function updatePickup(next: PickupState): void {
    setPickup(next);
    savePickup("joao", next, userId);
  }

  // Persist thread + stage on every change, once loaded (demo only).
  useEffect(() => {
    if (id !== "joao" || loadedFor === null) return;
    saveChat(userId, stage, messages);
  }, [id, stage, messages, loadedFor, userId]);

  // 5e: the latest message sits just above the composer. Bottom
  // anchoring (Lucas, 2026-12-11), same as the real thread: the
  // view follows the latest message while pinned to the bottom,
  // the first load jumps straight to it, and scrolling up to
  // read history unpins it (demo only).
  const { ref: bottomRef, follow, pin, isPinned } = useBottomAnchor();
  const hadMessages = useRef(false);
  useEffect(() => {
    if (id !== "joao" || messages.length === 0) return;
    if (messages[messages.length - 1].role === "user") pin();
    if (!isPinned()) {
      hadMessages.current = true;
      return;
    }
    follow(hadMessages.current ? "smooth" : "auto");
    hadMessages.current = true;
  }, [id, messages, stage, pin, isPinned, follow]);

  if (authLoading || !user) return null;

  // Any id other than "joao" is a real Supabase conversation:
  // the other side is a real Stoops user, not Boxie.
  if (id !== "joao") {
    return <RealChatThread conversationId={id} />;
  }

  // The demo item (TONSTAD desk, mock id "1") is gone — Lucas
  // deleted the 12 example listings on 2026-12-11 — so the item
  // card hides and the scripted messages fall back to a generic
  // desk in Lisbon. The pickup simulation itself still works
  // (type a pickup question to start it).
  const listing = getListingById("1");
  const demoLocation =
    listing?.location ?? (lang === "pt" ? "Lisboa" : "Lisbon");
  const demoTitle = listing?.title ?? (lang === "pt" ? "secretária" : "desk");

  function askPickup(userText?: string) {
    if (stage !== 0) return;
    setMessages([
      { role: "user", text: userText ?? t("convo.pickupQuestion") },
      {
        role: "boxie",
        text: t("convo.pickPrompt"),
      },
    ]);
    setStage(1);
  }

  function confirmSlots() {
    if (selected.length === 0) return;
    // Proposed in slot order — the seller confirms the first one.
    const proposed = SLOTS.filter((s) => selected.includes(s));
    updatePickup({
      status: "proposed",
      proposed,
      confirmedSlot: null,
    });
    setStage(2);
    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          role: "boxie",
          text: t("convo.sent"),
        },
      ]);
      window.setTimeout(() => {
        const slot = sellerConfirms(proposed);
        if (!slot) return;
        updatePickup({
          status: "confirmed",
          proposed,
          confirmedSlot: slot,
        });
        setStage(3);
        setMessages((prev) => [
          ...prev,
          { role: "seller", text: `${slot} works for me!` },
          {
            role: "boxie",
            text: t("convo.confirmed", {
              slot,
              location: demoLocation,
            }),
          },
        ]);
      }, 2500);
    }, 600);
  }

  /** Post-pickup: the buyer confirms the desk was collected. */
  function completePickup() {
    if (pickup.status !== "confirmed") return;
    updatePickup({ ...pickup, status: "completed" });
    setStage(4);
    setMessages((prev) => [
      ...prev,
      {
        role: "boxie",
        text: t("convo.complete", { title: demoTitle }),
      },
    ]);
  }

  /** The buyer can't make it: back to picking slots. */
  function reschedulePickup() {
    if (pickup.status !== "confirmed") return;
    updatePickup(EMPTY_PICKUP);
    setSelected([]);
    setStage(1);
    setMessages((prev) => [
      ...prev,
      {
        role: "boxie",
        text: t("convo.reschedule"),
      },
    ]);
  }

  async function sendMessage(text: string) {
    // Boxie, phase 2 (src/lib/boxie-client.ts → /api/boxie): the
    // server answers with the model when a key is configured, and
    // with the phase-1 rules reply otherwise. A pickup question
    // opens the slot picker (3d/4d) as in Figma.
    const reply = await askBoxie(text, listing?.id, lang);
    if (reply.action === "pickup" && stage === 0) {
      askPickup(text);
      return;
    }
    setMessages((prev) => [
      ...prev,
      { role: "user", text },
      { role: "boxie", text: reply.text },
    ]);
  }

  const faded = stage >= 2;
  // 5e variant: once the seller replies, the whole old thread dims to
  // 35% (the confirmation too); the seller's own messages stay 100%.
  const firstSellerIdx = messages.findIndex((m) => m.role === "seller");

  function renderThread() {
    const out: ReactNode[] = [];
    let i = 0;
    while (i < messages.length) {
      const m = messages[i];
      const isOld =
        firstSellerIdx !== -1 && i < firstSellerIdx && stage === 3;
      if (m.role === "seller") {
        // Consecutive seller messages share one avatar, 8px apart.
        const group: Msg[] = [];
        while (i < messages.length && messages[i].role === "seller") {
          group.push(messages[i]);
          i++;
        }
        out.push(
          <div key={`seller-${i}`} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="h-8 w-8 shrink-0 overflow-hidden rounded-full"
            >
              <Image
                src="/listings/joao-avatar.png"
                alt=""
                width={64}
                height={64}
                className="h-full w-full object-cover"
              />
            </span>
            <div className="flex flex-col gap-2">
              {group.map((g, gi) => (
                <p
                  key={gi}
                  className={`max-w-[280px] rounded-[18px] bg-fill px-3 py-3 text-subheadline text-ink ${
                    gi > 0 ? "rounded-tl-[4px]" : ""
                  }`}
                >
                  {g.text}
                </p>
              ))}
            </div>
          </div>,
        );
        continue;
      }
      if (m.role === "user") {
        out.push(
          <p
            key={i}
            className={`ml-auto max-w-[280px] rounded-[18px] bg-accent px-3 py-3 text-subheadline text-white ${
              isOld ? "opacity-35" : ""
            }`}
          >
            {m.text}
          </p>,
        );
        i++;
        continue;
      }
      out.push(
        <div
          key={i}
          className={`flex items-start gap-3 ${isOld ? "opacity-35" : ""}`}
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center">
            <BoxieMark size={15} />
          </span>
          {/* Boxie's replies are NOT speech bubbles (Lucas,
              2026-12-12): bare text beside the mark, like in
              the real thread — only the two people get bubbles. */}
          {isOld ? (
            <p className="max-w-[280px] whitespace-pre-line text-subheadline text-ink">
              {m.text}
            </p>
          ) : (
            <TypingMessage
              text={m.text}
              className="max-w-[280px] whitespace-pre-line text-subheadline text-ink"
            />
          )}
        </div>,
      );
      i++;
    }
    return out;
  }

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col px-4">
      {/* Top bar (2d) — sticky, so it stays on screen while the
          seller scrolls (Lucas, 2026-12-10). */}
      <div className="glass-regular glass-bar sticky top-0 z-30 -mx-4 flex items-center gap-2 px-4 py-1.5">
        <Link
          href="/mensagens"
          aria-label={t("convo.back")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-surface"
        >
          <ArrowLeftIcon className="h-4 w-4" />
        </Link>
        <span
          aria-hidden="true"
          className="h-10 w-10 shrink-0 overflow-hidden rounded-full"
        >
          <Image
            src="/listings/joao-avatar.png"
            alt=""
            width={80}
            height={80}
            className="h-full w-full object-cover"
          />
        </span>
        <span className="flex-1">
          <span className="block text-headline font-semibold text-ink">
            João Pedro
          </span>
          <span className="block text-subheadline text-ink-secondary">{t("convo.online")}</span>
        </span>
        <button
          type="button"
          aria-label={t("convo.options")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-surface"
        >
          <EllipsisVerticalIcon className="h-5 w-5" />
        </button>
      </div>

      {/* Item card (2d) — hidden now that the demo item is gone */}
      {listing && (
        <div
          className={`mt-4 rounded-2xl bg-surface px-4 py-3 transition-opacity ${faded ? "opacity-35" : ""}`}
        >
          <div className="flex items-center gap-3">
            <Image
              src={listing.image}
              alt=""
              width={128}
              height={128}
              className="h-16 w-16 shrink-0 rounded-[12px] object-cover"
            />
            <div className="min-w-0">
              <p className="truncate text-subheadline font-semibold text-ink">
                {listing.title}
              </p>
              <p className="mt-1 text-subheadline text-ink-secondary">
                {formatPrice(listing.priceCents)} ·{" "}
                {statusForPickup(pickup, listing.status)}
              </p>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => askPickup()}
              className="glass-regular flex h-[50px] flex-1 items-center justify-center rounded-full px-4 text-subheadline font-semibold text-ink"
            >
              {t("convo.makeOffer")}
            </button>
            <button
              type="button"
              onClick={() => askPickup()}
              className="bg-ink transition-colors hover:bg-ink/90 flex h-[50px] flex-1 items-center justify-center rounded-full px-4 text-subheadline font-semibold text-white"
            >
              {t("convo.reserve")}
            </button>
          </div>
        </div>
      )}

      {/* AI tag (2d) */}
      <p
        className={`mt-6 inline-flex h-7 items-center gap-1.5 self-center rounded-full bg-tag-ai px-3 text-[13px] leading-[18px] text-ink transition-opacity ${faded ? "opacity-35" : ""}`}
      >
        <SparklesIcon className="h-3 w-3 shrink-0" />
        {t("convo.aiTag")}
      </p>

      {/* Thread */}
      <div className="mt-6 flex flex-col gap-4" aria-live="polite">
        {renderThread()}
      </div>
      <div className="mt-4 flex flex-col gap-4 pb-24" aria-live="polite">
        {/* Day/time chips (3d/4d); they stay visible, dimmed, in 5e */}
        {stage >= 1 && (
          <>
            <ul
              className={`flex flex-wrap gap-2 ${stage >= 2 ? "pointer-events-none opacity-35" : ""}`}
              aria-label={t("convo.pickTimes")}
            >
              {SLOTS.map((slot) => {
                const active = selected.includes(slot);
                return (
                  <li key={slot}>
                    <button
                      type="button"
                      aria-pressed={active}
                      disabled={stage >= 2}
                      onClick={() =>
                        setSelected((prev) =>
                          active
                            ? prev.filter((s) => s !== slot)
                            : [...prev, slot],
                        )
                      }
                      className={
                        active
                          ? stage >= 2
                            ? "h-9 rounded-full bg-accent-soft px-4 text-subheadline font-semibold text-accent"
                            : "h-9 rounded-full bg-accent px-4 text-subheadline font-semibold text-white transition-colors hover:bg-accent-pressed"
                          : "h-9 rounded-full bg-fill px-4 text-subheadline text-ink transition-colors hover:bg-line"
                      }
                    >
                      {slot}
                    </button>
                  </li>
                );
              })}
            </ul>
            {stage === 1 && (
              <button
                type="button"
                onClick={confirmSlots}
                disabled={selected.length === 0}
                className={
                  selected.length === 0
                    ? "h-[50px] w-full rounded-full bg-fill text-body font-semibold text-ink-tertiary"
                    : "bg-ink transition-colors hover:bg-ink/90 h-[50px] w-full rounded-full text-body font-semibold text-white"
                }
              >
                {t("convo.confirm")}
              </button>
            )}
          </>
        )}
        {/* Phase 3 — post-pickup: confirm it happened, or reschedule. */}
        {stage === 3 && pickup.confirmedSlot && (
          <>
            <div className="rounded-2xl bg-surface px-4 py-3">
              <p className="text-subheadline font-semibold text-ink">
                {t("convo.reminderTitle", { slot: pickup.confirmedSlot })}
              </p>
              <p className="mt-1 text-sm leading-5 text-ink-secondary">
                {t("convo.reminderBody", { location: demoLocation })}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={completePickup}
                className="bg-ink transition-colors hover:bg-ink/90 h-[50px] flex-1 rounded-full px-4 text-body font-semibold text-white"
              >
                {t("convo.pickupDone")}
              </button>
              <button
                type="button"
                onClick={reschedulePickup}
                className="glass-regular h-[50px] flex-1 rounded-full px-4 text-body font-semibold text-ink"
              >
                {t("convo.cameUp")}
              </button>
            </div>
          </>
        )}
        <div ref={bottomRef} aria-hidden="true" />
      </div>

      {/* Composer (2d–5e): no attach button, surface circle +
          arrow. Full width with 16px side padding (Lucas,
          2026-12-11), in the thread's 560px column. */}
      <div className="fixed inset-x-0 bottom-24 z-40 mx-auto w-full max-w-[560px] px-4">
        <Composer
          placeholder={t("composer.write")}
          showAttach={false}
          variant="conversation"
          fullWidth
          onSend={sendMessage}
        />
      </div>
    </div>
  );
}
