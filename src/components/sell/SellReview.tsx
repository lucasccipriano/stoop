"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeftIcon, BoxieMark, TagIcon, XIcon } from "@/components/icons";
import ActionTray from "@/components/sell/ActionTray";
import TypingMessage from "@/components/chat/TypingMessage";
import { COMPARABLE_SALES } from "@/data/comps";
import { askSellAssistant } from "@/lib/boxie-sell-assistant";
import { useLanguage } from "@/context/LanguageContext";
import { formatPrice } from "@/lib/format";
import {
  categoryLabel,
  conditionLabel,
  slotLabel,
  urgencyLabel,
  weekdayLabel,
} from "@/lib/i18n";
import {
  CONDITION_BARS,
  daysSummary,
  isFullPickupExpansion,
  pickupDaysForUrgency,
  SELL_CATEGORIES,
  SELL_CONDITIONS,
  TIME_SLOTS,
  trayText,
  URGENCY_CHIPS,
  type SellDraft,
} from "@/lib/sell-draft";

/**
 * Amount fields: typing "150" into a field showing "0" must give 150,
 * never "0150". `type="number"` lets the browser keep the leading zero
 * in the displayed value, so amount fields are `type="text"` with
 * `inputMode="numeric"` and the value is normalised on every keystroke:
 * digits only, leading zeros stripped, empty means 0. The DOM value is
 * written back immediately so a zero never lingers even when the parsed
 * number is unchanged (React would otherwise skip the render).
 */
function parseAmount(raw: string): number {
  const digits = raw.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  return digits === "" ? 0 : Number(digits);
}

/**
 * Review in 5 steps (9a Suggested detailed 87:12668, 10a Editing fields
 * 97:4720, 11a Condition 93:4787, 12a Suggested price 93:5167,
 * 13a Edit price 93:5399, 14a Pick-up date 93:6854, 15a Choose the day
 * 93:7124, 15a step 5 93:7365).
 *
 * Corrections applied (see DECISIONS.md): the price range is one
 * consistent range from the comparable sales (mock €100–€180, 6
 * similar listings in the default draft, unless the live price route
 * answers — then the range, the dots and the suggested price
 * come from real eBay/OLX listings, see src/lib/pricing.ts; if
 * neither source answers the price is left empty and the seller
 * sets it by hand); condition has 6 options everywhere,
 * including the edit form; description and dimensions are the
 * sideboard's throughout.
 *
 * Figma structure kept here: each step opens with the previous step's
 * "Confirm" as a user bubble ("Your reply"), then Boxie's message
 * (16px Medium); the top bar has no Confirm pill (Figma's trailing is
 * invisible) — advancing is the footer Continue. Footers in steps 1–3
 * are two equal buttons; steps 4–5 use the floating action tray with
 * the composer inside (15a).
 */

/** Comparable-sale dots (12a): blue, mustard, terracotta, green, apricot. */
const SALE_DOT_COLORS = [
  "#4F7DB8",
  "#A0700F",
  "#C4552E",
  "#4F6B2E",
  "#E2A35E",
  "#4F7DB8",
];
const SALE_DOT_TOPS = [6, 2, 7, 3, 6, 4];

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
        checked ? "bg-[#3F7A4E]" : "bg-line"
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
          checked ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

/**
 * Figma chip (14a): unselected 36px, 13px Regular, border; selected
 * 32px, 13px Medium, ink background, white text, no border.
 */
function Chip({
  selected,
  onClick,
  children,
  label,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  label?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={selected}
      onClick={onClick}
      className={`flex items-center justify-center rounded-full border px-4 text-[13px] leading-[18px] ${
        selected
          ? "h-8 border-ink bg-ink font-medium text-white hover:bg-ink/90"
          : "h-9 border-line bg-white font-normal text-ink hover:border-ink hover:bg-surface"
      }`}
    >
      {children}
    </button>
  );
}

/** Step 5 shortcut chips, exactly as Figma draws them in 15a
    ("Suggestions"): unselected is surface with regular ink
    text and no edge; selected is peach with a terracotta edge
    and medium ink text. Both 36px with 12px side padding.
    A different selected state from the shared Chip (ink),
    which matches the urgency chips in 14a/15a. */
function SuggestionChip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex h-9 items-center justify-center rounded-full px-3 text-[13px] leading-[18px] ${
        selected
          ? "border border-accent bg-tile-peach font-medium text-ink"
          : "bg-surface font-normal text-ink"
      }`}
    >
      {children}
    </button>
  );
}

/** Time slot chip (15a): 2 per row, flex-1, 44px; selected ink/white. */
function TimeChip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex h-11 min-w-0 flex-1 items-center justify-center rounded-full border px-4 text-[15px] leading-[22px] ${
        selected
          ? "border-ink bg-ink font-medium text-white hover:bg-ink/90"
          : "border-line bg-white font-normal text-ink hover:border-ink hover:bg-surface"
      }`}
    >
      {children}
    </button>
  );
}

/** Heroicons check (16px, used in the "Confirm" user bubbles). */
function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );
}

/** Heroicons map-pin (16px, location tag on 9a). */
function MapPinIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
      <path d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
    </svg>
  );
}

/** Heroicons arrows-pointing-out (20px, size tile on 9a). */
function ExpandIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
    </svg>
  );
}

/** Two-tone swatch glyph (20px, material tile on 9a). */
function SwatchIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      className={className}
    >
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5a8.5 8.5 0 010 17z" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** "Your reply" bubble (9a–15a): right-aligned, surface, 14px. */
function YourReply({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-end">
      <p className="flex min-h-9 max-w-[280px] items-center gap-1.5 rounded-[20px] rounded-br-[4px] bg-surface px-4 py-2 text-sm leading-5 text-ink">
        {children}
      </p>
    </div>
  );
}

/** In the sell flow 0 means "not set yet", never a free listing —
    so it reads €0, not the catalogue's "Free". */
function sellPrice(euros: number): string {
  return euros <= 0 ? "€0" : formatPrice(euros * 100);
}

/**
 * Price range (9a/12a): "Price range" + €140 (24px Medium) beside a
 * track with the comparable-sale dots in their Figma colours and the
 * ink "Your price" marker. Step 3 makes it draggable through an
 * invisible range input over the track — no visible native slider,
 * as drawn.
 *
 * The dots and the range come from `comps` (the draft's comparable
 * sales). With no live comps they fall back to the mock list, so
 * the Figma example still renders exactly as drawn.
 */
function PriceRange({
  price,
  comps,
  interactive = false,
  onPriceChange,
}: {
  price: number;
  comps?: number[];
  interactive?: boolean;
  onPriceChange?: (price: number) => void;
}) {
  const { t } = useLanguage();
  const prices =
    comps ?? COMPARABLE_SALES.map((s) => s.price);
  if (prices.length < 2) {
    // No live comps (both sources failed): no range to draw.
    // The seller sets the price by hand — step 3's Edit price
    // sheet — and the step-3 Continue stays disabled until then.
    // (The price itself can be zeroed in that sheet: 0 means
    // "not set yet", not a free listing.)
    return (
      <div className="flex flex-col gap-1 rounded-[20px] bg-surface px-4 py-3">
        <p className="text-xs leading-4 text-ink-secondary">{t("review.priceRange")}</p>
        <p className="text-[15px] font-medium leading-5 text-ink">
          {t("review.noRange")}
        </p>
      </div>
    );
  }
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  // Clamped: a zeroed price sits at the left edge, never off-track.
  const pricePct = Math.min(
    100,
    Math.max(0, ((price - min) / (max - min)) * 100),
  );
  return (
    <div className="flex items-center gap-4 rounded-[20px] bg-surface px-4 py-3">
      <div className="shrink-0">
        <p className="text-xs leading-4 text-ink-secondary">{t("review.priceRange")}</p>
        <p className="text-2xl font-medium leading-[30px] tracking-[-0.48px] text-ink">
          {sellPrice(price)}
        </p>
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative h-[50px]">
          <div className="absolute left-0 right-0 top-[18px] h-1 rounded-full bg-line" />
          {prices.map((salePrice, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="absolute h-[9px] w-[9px] rounded-full"
              style={{
                left: `${((salePrice - min) / (max - min)) * 100}%`,
                top: `${SALE_DOT_TOPS[i % SALE_DOT_TOPS.length]}px`,
                backgroundColor: SALE_DOT_COLORS[i % SALE_DOT_COLORS.length],
                transform: "translateX(-50%)",
              }}
            />
          ))}
          <span
            aria-hidden="true"
            className="absolute top-3 h-4 w-4 -translate-x-1/2 rounded-full border-[3px] border-white bg-ink shadow"
            style={{ left: `${pricePct}%` }}
          />
          {interactive && (
            <>
              <label htmlFor="price-range" className="sr-only">
                {t("review.dragPrice")}
              </label>
              <input
                id="price-range"
                type="range"
                min={min}
                max={max}
                step={5}
                value={price}
                onChange={(e) => onPriceChange?.(Number(e.target.value))}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </>
          )}
        </div>
        <div className="flex justify-between text-xs leading-4 text-ink-secondary">
          <span>€{min}</span>
          <span>
            €{max} · {t("review.similarListings", { count: prices.length })}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Fixed footer (9a–13a): two equal flex-1 buttons, 56px. */
function FixedFooter({
  secondary,
  onSecondary,
  primary,
  onPrimary,
  primaryDisabled = false,
}: {
  secondary: string;
  onSecondary: () => void;
  primary: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line-focus bg-white shadow-[0_-6px_24px_rgba(42,33,27,0.06)]">
      <div className="mx-auto flex max-w-[560px] gap-2 px-5 pb-6 pt-2">
        <button
          type="button"
          onClick={onSecondary}
          className="flex h-14 flex-1 items-center justify-center rounded-full border border-line px-6 text-base font-semibold text-ink hover:bg-surface"
        >
          {secondary}
        </button>
        <button
          type="button"
          onClick={onPrimary}
          disabled={primaryDisabled}
          className="flex h-14 flex-1 items-center justify-center rounded-full bg-ink px-6 text-base font-semibold text-white hover:bg-ink/90 disabled:opacity-40"
        >
          {primary}
        </button>
      </div>
    </div>
  );
}

export default function SellReview({
  draft,
  onDraftChange,
  photo,
  location,
  onBackToPhotos,
  onDone,
  fromPreview,
  noAnalysis,
  isEdit,
}: {
  draft: SellDraft;
  onDraftChange: (next: SellDraft) => void;
  /** First uploaded photo, or the example sideboard photo. */
  photo: string;
  /** The seller's real place ("Neighbourhood, City"), from the
      saved coordinates — "Estrela, Lisbon" while there is none.
      Shown in the step-1 summary chip (Lucas, 2026-12-10). */
  location: string;
  onBackToPhotos: () => void;
  /** Step 5 done: show the preview (16a). Also the exit when
      the review was entered from the preview (Edit). */
  onDone: () => void;
  /** Entered from the preview's Edit button (Lucas, 2026-12-10):
      land on the fields form directly, and leaving the form —
      Save or Cancel — returns to the preview, not to the
      photos step or through steps 2–5. */
  fromPreview?: boolean;
  /** Editing a published listing (/publicar?edit=<id>): the
      listing is already public, so €0 is a real price — a free
      listing — not "not set yet". Step 3's Continue must not
      block on price > 0 in edit mode (Lucas, 2026-12-11). */
  isEdit?: boolean;
  /** The photo analysis failed (e.g. Groq 429) or the seller
      chose "fill in manually": there is no analysed draft, so
      step 1 lands on the fields form directly, with blank
      fields for the seller to fill in, and Boxie's message
      says so. Leaving the form stays in the normal flow
      (unlike fromPreview). */
  noAnalysis?: boolean;
}) {
  const { t, lang } = useLanguage();
  const [step, setStep] = useState(1);
  // Staged intro, like the photos step (Lucas, 2026-12-10):
  // Boxie's message for the step types out first, then the
  // step's content fades in. Each step plays its intro once
  // per review session — going back shows it at once.
  const playedStepsRef = useRef<Set<number>>(new Set());
  const [stepReady, setStepReady] = useState(false);
  useEffect(() => {
    setStepReady(playedStepsRef.current.has(step));
  }, [step]);
  const [editing, setEditing] = useState(
    Boolean(fromPreview || noAnalysis),
  );
  const [priceSheet, setPriceSheet] = useState(false);
  const [edit, setEdit] = useState({
    title: draft.title,
    description: draft.description,
    category: draft.category,
    brand: draft.brand,
    material: draft.material,
    condition: draft.condition,
    heightCm: draft.heightCm,
    widthCm: draft.widthCm,
    depthCm: draft.depthCm,
  });
  const [sheetPrice, setSheetPrice] = useState(draft.price);
  const [sheetLowest, setSheetLowest] = useState(draft.lowest);
  const priceInputRef = useRef<HTMLInputElement | null>(null);
  const lowestInputRef = useRef<HTMLInputElement | null>(null);
  const sheetFocusRef = useRef<"price" | "lowest">("price");
  /** Open the Edit price sheet (13a) — from the Edit price
      button or from either value itself (Lucas, 2026-12-10):
      tapping a value edits it the same way, and the sheet opens
      with that field focused. The lowest value was a plain <p>
      until now, so tapping it did nothing — that was the bug. */
  function openPriceSheet(focus: "price" | "lowest" = "price") {
    setSheetPrice(draft.price);
    setSheetLowest(draft.lowest);
    sheetFocusRef.current = focus;
    setPriceSheet(true);
  }
  useEffect(() => {
    if (!priceSheet) return;
    const target =
      sheetFocusRef.current === "lowest"
        ? lowestInputRef.current
        : priceInputRef.current;
    target?.focus();
  }, [priceSheet]);
  // The sell assistant's thread in the tray composer (steps 4–5),
  // e.g. after "set the price to €120". Shown under Boxie's step
  // message, above the step content — a real chat thread, so
  // follow-ups ("add Tuesday too") refer to what was said.
  const [assistantThread, setAssistantThread] = useState<
    { id: string; role: "user" | "boxie"; text: string }[]
  >([]);
  const [assistantThinking, setAssistantThinking] = useState(false);
  // Stable message ids: TypingMessage keys on them, so a re-render
  // never restarts a reply's typing animation.
  const threadIdRef = useRef(0);
  const nextThreadId = () => `t${++threadIdRef.current}`;

  // Step copy, translated (the EN values are the Figma strings).
  const stepTitles = [
    t("review.step1"),
    t("review.step2"),
    t("review.step3"),
    t("review.step4"),
    t("review.step5"),
  ];
  const stepMessages = [
    noAnalysis ? t("review.msg1NoAnalysis") : t("review.msg1"),
    t("review.msg2"),
    t("review.msg3"),
    t("review.msg4"),
    t("review.msg5"),
  ];
  const stepSubs = ["", t("review.sub2"), "", "", t("review.sub5")];

  // Pickup days for the draft's urgency, from the real calendar.
  // The range drives the step-4 pills, the step-5 times and the
  // summaries — picked days always stay inside it (see
  // pickupDaysForUrgency in sell-draft.ts).
  const pickupDays = pickupDaysForUrgency(draft.urgency);
  // The step 4/5 content, scrolled to the top when the seller
  // types days in the tray composer (see askAssistant).
  const stepContentRef = useRef<HTMLDivElement | null>(null);

  // Chat-set pickup (Lucas, 2026-12-10): when the seller types
  // the date and/or time in the tray composer, the assistant
  // patches the draft — and the option chips are then redundant.
  // The flags are set only by assistant patches in this review
  // session — and, on a fresh entry, from days/slots the opening
  // chat already patched in (the pills UI hasn't been shown yet,
  // so those could only come from the chat). A remount from the
  // preview (fromPreview) does not re-derive them: days picked
  // by tapping stay visible for editing. `any` is the exception
  // to hiding: when the assistant expanded "any day, any time"
  // to the whole window (Lucas, 2026-12-10), the chips stay
  // visible with everything selected, so the seller sees what
  // was set and can narrow it down.
  const [chatPickup, setChatPickup] = useState(() => ({
    days: !fromPreview && draft.days.length > 0,
    slots:
      !fromPreview &&
      Object.values(draft.slots).some((s) => s.length > 0),
    any:
      !fromPreview &&
      isFullPickupExpansion(draft.days, draft.slots, draft.urgency),
  }));
  /** Date + time both typed: the step-4/5 option chips hide —
   * unless the assistant expanded "any day, any time" to the
   * whole window, which stays visible with everything selected. */
  const hidePickupChips = chatPickup.days && chatPickup.slots && !chatPickup.any;

  async function askAssistant(text: string) {
    const clean = text.trim();
    if (!clean || assistantThinking) return;
    setAssistantThread((prev) => [
      ...prev,
      { id: nextThreadId(), role: "user", text: clean },
    ]);
    setAssistantThinking(true);
    const history = assistantThread.map((m) => ({
      role: (m.role === "user" ? "user" : "assistant") as
        | "user"
        | "assistant",
      content: m.text,
    }));
    const result = await askSellAssistant(clean, draft, history, lang);
    setAssistantThinking(false);
    if (result) {
      // The patch is applied immediately — only the reply TEXT is
      // revealed slowly by TypingMessage.
      if (result.patch) {
        onDraftChange({ ...draft, ...result.patch });
        // Chat-set pickup (see chatPickup): record what the
        // assistant just set from the seller's message.
        const hasDays =
          Array.isArray(result.patch.days) &&
          result.patch.days.length > 0;
        const hasSlots =
          result.patch.slots != null &&
          Object.values(result.patch.slots).some((s) => s.length > 0);
        // A full-window expansion ("any day, any time") keeps the
        // chips visible with everything selected, so `any` is
        // recomputed from the merged draft on every pickup patch
        // — narrowing to specific days clears it again.
        if (hasDays || hasSlots || "urgency" in result.patch) {
          const mergedDays = Array.isArray(result.patch.days)
            ? result.patch.days
            : draft.days;
          const mergedSlots =
            result.patch.slots != null ? result.patch.slots : draft.slots;
          const mergedUrgency =
            typeof result.patch.urgency === "string"
              ? result.patch.urgency
              : draft.urgency;
          const full = isFullPickupExpansion(
            mergedDays,
            mergedSlots,
            mergedUrgency,
          );
          setChatPickup((prev) => ({
            days: prev.days || hasDays,
            slots: prev.slots || hasSlots,
            any: full,
          }));
        }
        // Date typed, no time yet, on step 4: show the hours —
        // jump to step 5 (its time slots) instead of leaving
        // the date chips on screen. When the time was typed too
        // (or was already set), stay: the chips hide and
        // Continue is the way forward.
        if (step === 4 && hasDays && !hasSlots && !chatPickup.slots) {
          setStep(5);
        }
      }
      setAssistantThread((prev) => [
        ...prev,
        { id: nextThreadId(), role: "boxie", text: result.reply },
      ]);
      // The seller typed days: scroll the step's options to the
      // top of the conversation, like a normal chat scrolls to
      // the new content — so they see the updated day pills.
      if (
        result.patch &&
        ("days" in result.patch ||
          "slots" in result.patch ||
          "urgency" in result.patch)
      ) {
        window.setTimeout(() => {
          const el = stepContentRef.current;
          if (!el) return;
          const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches;
          el.scrollIntoView({
            behavior: reduced ? "auto" : "smooth",
            block: "start",
          });
        }, 120);
      }
    } else {
      setAssistantThread((prev) => [
        ...prev,
        {
          id: nextThreadId(),
          role: "boxie",
          text: t("review.assistantDown"),
        },
      ]);
    }
  }

  const set = <K extends keyof SellDraft>(key: K, value: SellDraft[K]) =>
    onDraftChange({ ...draft, [key]: value });

  function next() {
    if (step < 5) setStep(step + 1);
    else onDone();
  }
  function back() {
    if (step > 1) setStep(step - 1);
    else if (fromPreview) onDone();
    else onBackToPhotos();
  }

  const filledBars = CONDITION_BARS[draft.condition] ?? 3;
  // Step 5 is ready when every picked day has a time — or when
  // no days were picked at all ("No rush": the buyer arranges
  // pickup by message).
  const step5Ready =
    draft.days.length === 0 ||
    draft.days.every((d) => (draft.slots[d] ?? []).length > 0);

  function toggleSlot(day: string, slot: string) {
    const current = draft.slots[day] ?? [];
    const nextSlots = current.includes(slot)
      ? current.filter((s) => s !== slot)
      : [...current, slot];
    set("slots", { ...draft.slots, [day]: nextSlots });
  }

  /** Shortcut chips below the time slots (step 5): a chip is
      marked when every picked day includes its slots, so more
      than one chip can be marked at once (Lucas, 2026-12-11).
      Tapping a marked chip removes only its slots; tapping an
      unmarked one adds its slots to every picked day. "Any
      time" adds all four slots, or clears them all when every
      day already has all four. */
  const chipMarked = (wanted: readonly string[]) =>
    draft.days.length > 0 &&
    draft.days.every((d) => {
      const slots = draft.slots[d] ?? [];
      return wanted.every((s) => slots.includes(s));
    });
  function toggleChip(wanted: readonly string[]) {
    const next: Record<string, string[]> = {};
    draft.days.forEach((d) => {
      const slots = draft.slots[d] ?? [];
      if (chipMarked(wanted)) {
        next[d] = slots.filter((s) => !wanted.includes(s));
      } else {
        next[d] = [...slots, ...wanted.filter((s) => !slots.includes(s))];
      }
    });
    set("slots", next);
  }

  const replyBubble =
    step === 5 ? (
      <YourReply>{daysSummary(draft.days, lang, pickupDays)}</YourReply>
    ) : step >= 2 ? (
      <YourReply>
        <CheckIcon className="h-4 w-4 shrink-0" />
        {t("review.confirm")}
      </YourReply>
    ) : null;

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-[560px] flex-col px-4">
      {/* Top bar: back, title, "Step X of 5". No Confirm pill — Figma's
          trailing is invisible; advancing is the footer Continue.
          Sticky, so it stays on screen while the seller scrolls
          (Lucas, 2026-12-10). */}
      <div className="sticky top-0 z-30 -mx-4 flex items-center gap-2 bg-page px-4 py-1.5">
        <button
          type="button"
          onClick={back}
          aria-label={t("review.back")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink hover:bg-line-subtle"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        <div className="flex-1 text-center">
          <p className="text-[15px] font-semibold leading-5 text-ink">
            {stepTitles[step - 1]}
          </p>
          <p className="text-[11px] font-semibold uppercase leading-4 tracking-[1px] text-ink-secondary">
            {t("review.stepOf", { n: step })}
          </p>
        </div>
        <span className="w-11 shrink-0" aria-hidden="true" />
      </div>

      {/* Previous step's reply + Boxie's message for this step.
          The message types out on first entry to the step (see
          stepReady above); the step's content fades in after. */}
      <div className="flex flex-col gap-4 pt-3">
        {replyBubble}
        <div className="flex items-start gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center">
            <BoxieMark size={15} />
          </span>
          <div>
            {stepReady ? (
              <p className="max-w-[300px] text-base font-medium leading-[22px] text-ink">
                {step === 3 && draft.comps.length < 2
                  ? t("review.noComps")
                  : stepMessages[step - 1]}
              </p>
            ) : (
              <TypingMessage
                key={`step-${step}`}
                text={
                  step === 3 && draft.comps.length < 2
                    ? t("review.noComps")
                    : stepMessages[step - 1]
                }
                className="max-w-[300px] text-base font-medium leading-[22px] text-ink"
                onDone={() => {
                  playedStepsRef.current.add(step);
                  setStepReady(true);
                }}
              />
            )}
            {stepSubs[step - 1] && (
              <p className="mt-1 max-w-[300px] text-[13px] leading-[18px] text-ink-secondary">
                {stepSubs[step - 1]}
              </p>
            )}
          </div>
        </div>
        {assistantThread.length > 0 && (
          <div className="flex flex-col gap-4">
            {assistantThread.map((m) =>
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
                    className="max-w-[300px] text-base font-medium leading-[22px] text-ink"
                  />
                </div>
              ),
            )}
          </div>
        )}
        {assistantThinking && (
          <div className="flex items-start gap-3">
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
      </div>

      {/* ---------- STEP 1 — Suggested detailed (9a) ---------- */}
      {step === 1 &&
        stepReady &&
        (editing ? (
          <>
          <div className="fade-in mt-6 flex flex-col gap-5 pb-32">
            <h2 className="text-xl font-medium leading-6 text-ink">
              {t("review.editDetails")}
            </h2>
            <p className="text-sm leading-5 text-ink-secondary">
              {t("review.editSub")}
            </p>
            <div>
              <label htmlFor="edit-title" className="text-sm font-semibold">
                {t("review.title")}
              </label>
              <input
                id="edit-title"
                value={edit.title}
                onChange={(e) => setEdit({ ...edit, title: e.target.value })}
                className="mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink sell-field focus:border-accent"
              />
            </div>
            <div>
              <label htmlFor="edit-desc" className="text-sm font-semibold">
                {t("review.description")}
              </label>
              <textarea
                id="edit-desc"
                rows={4}
                value={edit.description}
                onChange={(e) =>
                  setEdit({ ...edit, description: e.target.value })
                }
                className="mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink sell-field focus:border-accent"
              />
            </div>
            {/* Brand (Lucas, 2026-12-10): the form had no brand
                field, even though the draft carries one and the
                analysis detects it when a logo is visible. Not
                in Figma 10a — deliberate addition. */}
            <div>
              <label htmlFor="edit-brand" className="text-sm font-semibold">
                {t("review.brand")}
              </label>
              <input
                id="edit-brand"
                value={edit.brand}
                onChange={(e) =>
                  setEdit({ ...edit, brand: e.target.value })
                }
                className="mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink sell-field focus:border-accent"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="edit-cat" className="text-sm font-semibold">
                  {t("review.category")}
                </label>
                <select
                  id="edit-cat"
                  value={edit.category}
                  onChange={(e) =>
                    setEdit({ ...edit, category: e.target.value })
                  }
                  className="mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink sell-field focus:border-accent"
                >
                  {SELL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {categoryLabel(c, lang)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="edit-material"
                  className="text-sm font-semibold"
                >
                  {t("review.material")}
                </label>
                <input
                  id="edit-material"
                  value={edit.material}
                  onChange={(e) =>
                    setEdit({ ...edit, material: e.target.value })
                  }
                  className="mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink sell-field focus:border-accent"
                />
              </div>
            </div>
            <fieldset>
              <legend className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
                {t("review.condition")}
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {SELL_CONDITIONS.map((c) => (
                  <Chip
                    key={c}
                    selected={edit.condition === c}
                    onClick={() => setEdit({ ...edit, condition: c })}
                  >
                    {conditionLabel(c, lang)}
                  </Chip>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
                {t("review.size")}
              </legend>
              <div className="mt-2 grid grid-cols-3 gap-3">
                {(
                  [
                    [t("review.height"), "heightCm"],
                    [t("review.width"), "widthCm"],
                    [t("review.depth"), "depthCm"],
                  ] as const
                ).map(([label, key]) => (
                  <div key={key}>
                    <label
                      htmlFor={`edit-${key}`}
                      className="text-sm font-semibold"
                    >
                      {label}
                    </label>
                    <input
                      id={`edit-${key}`}
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={edit[key]}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => {
                        const n = Math.max(1, parseAmount(e.target.value));
                        e.target.value = String(n);
                        setEdit({ ...edit, [key]: n });
                      }}
                      className="mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink sell-field focus:border-accent"
                    />
                  </div>
                ))}
              </div>
              <p className="mt-2 flex h-7 w-fit items-center rounded-full bg-surface px-3 text-[13px] font-medium leading-[18px] text-ink">
                {t("review.estimated")}{" "}
                <span className="underline">{t("review.measure")}</span>
              </p>
            </fieldset>
          </div>
          <FixedFooter
            secondary={t("review.cancel")}
            onSecondary={() => {
              // From the preview: leaving the form returns there.
              if (fromPreview) {
                onDone();
                return;
              }
              setEdit({
                title: draft.title,
                description: draft.description,
                category: draft.category,
                brand: draft.brand,
                material: draft.material,
                condition: draft.condition,
                heightCm: draft.heightCm,
                widthCm: draft.widthCm,
                depthCm: draft.depthCm,
              });
              setEditing(false);
            }}
            primary={t("review.save")}
            // A listing needs a title, a category and a
            // condition to publish: in the analysed flow these
            // are always filled, so this only bites in the
            // manual form (analysis failed), where it stops an
            // empty listing from being saved.
            primaryDisabled={
              edit.title.trim() === "" ||
              edit.category === "" ||
              (edit.condition as string) === ""
            }
            onPrimary={() => {
              onDraftChange({ ...draft, ...edit });
              // From the preview: saving returns there with the
              // new values; in the normal flow it shows step 1.
              if (fromPreview) onDone();
              else setEditing(false);
            }}
          />
        </>
      ) : (
          <>
          <div className="fade-in mt-3 flex flex-col gap-3 pb-32">
            {/* Photo stage (9a): glow + tilted polaroid 150×184,
                white 5px border, + 4 floating pills. */}
            <div className="relative mx-auto h-[250px] w-full max-w-[358px] shrink-0 rounded-[28px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/figma/orbit/glow.svg"
                alt=""
                aria-hidden="true"
                className="absolute left-[43px] top-[-11px] h-[272px] w-[272px]"
              />
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="rotate-3">
                  <div className="h-[184px] w-[150px] overflow-hidden rounded-2xl border-[5px] border-white shadow-[0_6px_10px_rgba(42,33,27,0.06)]">
                    <Image
                      src={photo}
                      alt={draft.title}
                      width={600}
                      height={736}
                      unoptimized={photo.startsWith("data:")}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
              {/* Highlight pills (9a): data-driven from the photo
                  analysis (draft.highlights) — the small colour dots
                  were deliberately removed, they are not in Figma. */}
              {(
                [
                  "left-3 top-[34px]",
                  "left-[231px] top-[26px]",
                  "left-[267px] top-[132px]",
                  "left-3 top-[186px]",
                ] as const
              ).map(
                (pos, i) =>
                  draft.highlights[i] && (
                    <span
                      key={draft.highlights[i]}
                      className={`absolute ${pos} flex min-h-[30px] items-center rounded-full bg-white px-3 py-1 text-[13px] font-medium leading-[18px] text-ink shadow-[0_6px_10px_rgba(42,33,27,0.06)]`}
                    >
                      {draft.highlights[i]}
                    </span>
                  ),
              )}
            </div>

            <div>
              <h2 className="text-xl font-medium leading-[26px] tracking-[-0.4px] text-ink">
                {draft.title}
              </h2>
              <p className="mt-1 text-sm leading-5 text-ink-secondary">
                {draft.description}
              </p>
            </div>

            {/* Detail tiles (9a): 2 rows × 2 tiles, 68px, surface. */}
            <div className="flex gap-2">
              <div className="flex h-[68px] min-w-0 flex-1 items-center gap-2 rounded-[20px] bg-surface px-3">
                <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[12px] bg-tile-sage text-ink">
                  <TagIcon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs leading-4 text-ink-secondary">
                    {t("review.catLabel")}
                  </span>
                  <span className="block truncate text-[13px] font-medium leading-[18px] text-ink">
                    {categoryLabel("Storage", lang)} ›{" "}
                    {categoryLabel(draft.category, lang)}
                  </span>
                </span>
              </div>
              <div className="flex h-[68px] min-w-0 flex-1 items-center gap-2 rounded-[20px] bg-surface px-3">
                <span className="min-w-0 flex-1">
                  <span className="block text-xs leading-4 text-ink-secondary">
                    {t("review.condLabel", {
                      condition: conditionLabel(draft.condition, lang),
                    })}
                  </span>
                  <span
                    className="mt-1.5 flex gap-1"
                    aria-label={t("review.conditionTile", {
                      condition: conditionLabel(draft.condition, lang),
                      bars: filledBars,
                    })}
                  >
                    {[0, 1, 2, 3, 4].map((i) => (
                      <span
                        key={i}
                        aria-hidden="true"
                        className={`h-2 flex-1 rounded-full ${
                          i < filledBars ? "bg-success" : "bg-line"
                        }`}
                      />
                    ))}
                  </span>
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <div className="flex h-[68px] min-w-0 flex-1 items-center gap-2 rounded-[20px] bg-surface px-3">
                <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[12px] bg-tile-sage text-ink">
                  <SwatchIcon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs leading-4 text-ink-secondary">
                    {t("review.matLabel")}
                  </span>
                  <span className="block truncate text-[13px] font-medium leading-[18px] text-ink">
                    {draft.material}
                  </span>
                </span>
              </div>
              <div className="flex h-[68px] min-w-0 flex-1 items-center gap-2 rounded-[20px] bg-surface px-3">
                <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[12px] bg-tile-sage text-ink">
                  <ExpandIcon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs leading-4 text-ink-secondary">
                    {t("review.sizeLabel")}
                  </span>
                  <span className="block truncate text-[13px] font-medium leading-[18px] text-ink">
                    {draft.heightCm} × {draft.widthCm} × {draft.depthCm} cm
                  </span>
                </span>
              </div>
            </div>

            {/* Brand tile (Lucas, 2026-12-10): the analysis
                detects the brand when a logo is visible, but
                step 1 never showed it. Only when set — an
                empty tile would look broken in the manual form. */}
            {draft.brand && (
              <div className="flex gap-2">
                <div className="flex h-[68px] min-w-0 flex-1 items-center gap-2 rounded-[20px] bg-surface px-3">
                  <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[12px] bg-tile-sage text-ink">
                    <TagIcon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs leading-4 text-ink-secondary">
                      {t("review.brand")}
                    </span>
                    <span className="block truncate text-[13px] font-medium leading-[18px] text-ink">
                      {draft.brand}
                    </span>
                  </span>
                </div>
              </div>
            )}

            <PriceRange price={draft.price} comps={draft.comps} />

            <span className="flex h-7 w-fit items-center gap-1.5 rounded-full bg-tile-mint px-3 text-[13px] leading-[18px] text-ink">
              <MapPinIcon className="h-4 w-4" />
              {location}
            </span>

          </div>
          <FixedFooter
            secondary={t("review.edit")}
            onSecondary={() => setEditing(true)}
            primary={t("review.continue")}
            onPrimary={next}
          />
        </>
      ))}

      {/* ---------- STEP 2 — Condition (11a) ---------- */}
      {step === 2 && stepReady && (
        <>
        <div className="fade-in mt-6 flex flex-col gap-6 pb-32">
          <fieldset>
            <legend className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
              {t("review.condition")}
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {SELL_CONDITIONS.map((c) => (
                <Chip
                  key={c}
                  selected={draft.condition === c}
                  onClick={() => set("condition", c)}
                >
                  {conditionLabel(c, lang)}
                </Chip>
              ))}
            </div>
          </fieldset>

          <div>
            <p className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
              {t("review.quickCheck")}
            </p>
            <ul className="mt-2 flex flex-col gap-1">
              {(
                [
                  ["stable", t("review.stable"), t("review.stableSub")],
                  ["smokeFree", t("review.smoke"), t("review.smokeSub")],
                  ["petFree", t("review.pet"), t("review.petSub")],
                ] as const
              ).map(([key, title, sub]) => (
                <li
                  key={key}
                  className="flex items-center gap-3 rounded-2xl bg-surface px-3 py-3"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium leading-5 text-ink">
                      {title}
                    </span>
                    <span className="block text-[13px] leading-[18px] text-ink-secondary">
                      {sub}
                    </span>
                  </span>
                  <Toggle
                    checked={draft[key]}
                    onChange={(v) => set(key, v)}
                    label={title}
                  />
                </li>
              ))}
            </ul>
          </div>

        </div>
        <FixedFooter
          secondary={t("review.back")}
          onSecondary={back}
          primary={t("review.continue")}
          onPrimary={next}
        />
      </>
    )}

      {/* ---------- STEP 3 — Suggested price (12a + 13a) ---------- */}
      {step === 3 && stepReady && (
        <>
        <div className="fade-in mt-6 flex flex-col gap-4 pb-32">
          <div className="flex items-start justify-between border-b border-line pb-3">
            <div>
              <p className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
                {t("review.original")}
              </p>
              <button
                type="button"
                onClick={() => openPriceSheet("price")}
                aria-label={t("review.editPrice")}
                className="mt-1 block text-2xl font-medium leading-[30px] tracking-[-0.48px] text-ink hover:underline"
              >
                {sellPrice(draft.price)}
              </button>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
                {t("review.lowest")}
              </p>
              {/* The lowest is only editable while Boxie handles
                  offers (Lucas, 2026-12-11): without the toggle
                  there is no minimum, so the field is disabled
                  and shows €0. */}
              <button
                type="button"
                disabled={!draft.handleOffers}
                onClick={() => openPriceSheet("lowest")}
                aria-label={t("review.editPrice")}
                className={`mt-1 block text-2xl font-medium leading-[30px] tracking-[-0.48px] text-ink ${
                  draft.handleOffers
                    ? "hover:underline"
                    : "cursor-not-allowed opacity-40"
                }`}
              >
                {sellPrice(draft.lowest)}
              </button>
            </div>
            <button
              type="button"
              onClick={() => openPriceSheet("price")}
              className="flex h-12 items-center rounded-full border border-line bg-white px-5 text-sm font-semibold text-ink hover:bg-surface"
            >
              {t("review.editPrice")}
            </button>
          </div>

          <div className="flex flex-col gap-4 pt-4">
            <PriceRange
              price={draft.price}
              comps={draft.comps}
              interactive
              onPriceChange={(price) => {
                // One update (see the price sheet): two set() calls
                // in a row lose the first — the lowest never moved.
                onDraftChange({
                  ...draft,
                  lowest: Math.min(draft.lowest, Math.max(0, price - 5)),
                  price,
                });
              }}
            />

            <div className="flex items-center gap-3 rounded-[20px] bg-surface px-4 py-3">
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium leading-5 text-ink">
                  {t("review.handleOffers")}
                </span>
                {/* The sub-line describes the on-state ("Yes from
                    €X…"): with the toggle off it would read "Yes
                    from €0", so it is hidden until the toggle is
                    on (Lucas, 2026-12-11). */}
                {draft.handleOffers && (
                  <span className="block text-[13px] leading-[18px] text-ink-secondary">
                    {t("review.handleOffersSub", {
                      lowest: sellPrice(draft.lowest),
                    })}
                  </span>
                )}
              </span>
              <Toggle
                checked={draft.handleOffers}
                onChange={(v) =>
                  onDraftChange({
                    ...draft,
                    handleOffers: v,
                    // Turning the toggle off clears the minimum
                    // with it (Lucas, 2026-12-11): without Boxie
                    // handling offers there is nothing to offer
                    // against, and the preview hides "Open to
                    // offers". Turning it back on leaves €0 for
                    // the seller to set.
                    lowest: v ? draft.lowest : 0,
                  })
                }
                label={t("review.handleOffers")}
              />
            </div>
          </div>

        </div>
        <FixedFooter
          secondary={t("review.back")}
          onSecondary={back}
          primary={t("review.continue")}
          onPrimary={next}
          // New listings need a price before they can publish
          // (0 means "not set yet"). In edit mode the listing is
          // already public, so €0 is a legitimate free listing
          // and must not block the seller (Lucas, 2026-12-11).
          primaryDisabled={draft.price <= 0 && !isEdit}
        />

          {/* Bottom sheet — Edit price (13a) */}
          {priceSheet && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={t("review.editPrice")}
              className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40"
              onClick={() => setPriceSheet(false)}
            >
              <div
                className="w-full max-w-[560px] rounded-t-[28px] bg-white p-5 pb-8"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-medium leading-6 text-ink">
                    {t("review.editPrice")}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setPriceSheet(false)}
                    aria-label={t("review.closeSheet")}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink hover:bg-line-subtle"
                  >
                    <XIcon className="h-5 w-5" />
                  </button>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="sheet-price"
                      className="text-sm font-semibold"
                    >
                      {t("review.originalLabel")}
                    </label>
                    <input
                      id="sheet-price"
                      ref={priceInputRef}
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={sheetPrice}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => {
                        const n = parseAmount(e.target.value);
                        e.target.value = String(n);
                        setSheetPrice(n);
                      }}
                      className="mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink sell-field focus:border-accent"
                    />
                  </div>
                  {/* The lowest is only editable while Boxie
                      handles offers (Lucas, 2026-12-11) — the
                      field is disabled with the toggle off. */}
                  <div className={!draft.handleOffers ? "opacity-40" : undefined}>
                    <label
                      htmlFor="sheet-lowest"
                      className="text-sm font-semibold"
                    >
                      {t("review.lowestLabel")}
                    </label>
                    <input
                      id="sheet-lowest"
                      ref={lowestInputRef}
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      disabled={!draft.handleOffers}
                      value={sheetLowest}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => {
                        const n = parseAmount(e.target.value);
                        e.target.value = String(n);
                        setSheetLowest(n);
                      }}
                      className="mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink sell-field focus:border-accent"
                    />
                  </div>
                </div>
                {/* 0 is allowed: it means "not set yet" — the whole
                    value can be cleared. Lowest must stay below the
                    asking price whenever the price is above 0. */}
                {sheetPrice > 0 && sheetLowest >= sheetPrice && (
                  <p role="alert" className="mt-3 text-sm font-medium text-red-800">
                    {t("review.lowestAlert")}
                  </p>
                )}
                <button
                  type="button"
                  disabled={
                    sheetPrice < 0 ||
                    sheetLowest < 0 ||
                    sheetLowest > sheetPrice ||
                    (sheetPrice > 0 && sheetLowest >= sheetPrice)
                  }
                  onClick={() => {
                    // One update: two set() calls in a row close over
                    // the same draft, so the second overwrote the
                    // first and the price never saved (stayed €0).
                    onDraftChange({
                      ...draft,
                      price: sheetPrice,
                      lowest: sheetLowest,
                    });
                    setPriceSheet(false);
                  }}
                  className="mt-5 flex h-14 w-full items-center justify-center rounded-full bg-ink px-6 text-base font-semibold text-white hover:bg-ink/90 disabled:opacity-40"
                >
                  {t("review.sheetNext")}
                </button>
              </div>
            </div>
          )}
      </>
    )}

      {/* ---------- STEP 4 — Pick-up date, urgency + days (14a + 15a) ---------- */}
      {step === 4 && stepReady && (
        <>
        <div ref={stepContentRef} className="fade-in mt-6 flex flex-col gap-6 pb-44">
          {/* Chat-set pickup: date + time typed — the options
              are redundant, so they hide (see hidePickupChips). */}
          <fieldset className={hidePickupChips ? "hidden" : undefined}>
            <legend className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
              {t("review.urgency")}
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {URGENCY_CHIPS.map((u) => (
                <Chip
                  key={u}
                  selected={draft.urgency === u}
                  onClick={() => {
                    // The urgency defines the days shown: changing
                    // it drops picked days (and their times) that
                    // fall outside the new window, in one update.
                    const range = pickupDaysForUrgency(u);
                    const keptDays = draft.days.filter((k) =>
                      range.some((d) => d.key === k),
                    );
                    const keptSlots: Record<string, string[]> = {};
                    for (const k of keptDays) {
                      if ((draft.slots[k] ?? []).length > 0) {
                        keptSlots[k] = draft.slots[k];
                      }
                    }
                    onDraftChange({
                      ...draft,
                      urgency: u,
                      days: keptDays,
                      slots: keptSlots,
                    });
                  }}
                >
                  {urgencyLabel(u, lang)}
                </Chip>
              ))}
            </div>
          </fieldset>

          <fieldset className={hidePickupChips ? "hidden" : undefined}>
            <legend className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
              {t("review.around")}
            </legend>
            {pickupDays.length > 0 ? (
              <div
                key={draft.urgency}
                className="fade-in mt-2 flex flex-wrap gap-2"
                role="group"
                aria-label="Pick-up days"
              >
                {pickupDays.map((d) => {
                  const selected = draft.days.includes(d.key);
                  return (
                    <button
                      key={d.key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        set(
                          "days",
                          selected
                            ? draft.days.filter((k) => k !== d.key)
                            : [...draft.days, d.key].sort(
                                (a, b) =>
                                  pickupDays.findIndex((x) => x.key === a) -
                                  pickupDays.findIndex((x) => x.key === b),
                              ),
                        )
                      }
                      className={`flex h-[54px] w-[44px] shrink-0 flex-col items-center justify-center rounded-full text-[13px] font-medium leading-4 ${
                        selected
                          ? "bg-ink text-white hover:bg-ink/90"
                          : "bg-surface text-ink hover:bg-line-subtle"
                      }`}
                    >
                      <span>{d.key.split(" ")[0]}</span>
                      <span>{d.key.split(" ")[1]}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="mt-2 text-[13px] leading-[18px] text-ink-secondary">
                {draft.urgency === "No rush"
                  ? t("review.noRushNote")
                  : t("review.pickUrgencyFirst")}
              </p>
            )}
          </fieldset>

        </div>
        <ActionTray
          summary={trayText(draft.days, lang, pickupDays)}
          onContinue={next}
          continueDisabled={
            draft.urgency !== "No rush" && draft.days.length === 0
          }
          onComposerSend={(text) => void askAssistant(text)}
        />
      </>
    )}

      {/* ---------- STEP 5 — Pick-up times (15a variante) ---------- */}
      {step === 5 && stepReady && (
        <>
        <div ref={stepContentRef} className="fade-in mt-6 flex flex-col gap-6 pb-44">
          {draft.days.length === 0 && (
            <p className="text-[13px] leading-[18px] text-ink-secondary">
              {t("review.noRushNote")}
            </p>
          )}
          {pickupDays.filter((d) => draft.days.includes(d.key)).map((d) => (
            <fieldset
              key={d.key}
              className={hidePickupChips ? "hidden" : undefined}
            >
              <legend className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
                {weekdayLabel(d.weekday, lang)} {d.label.split(" ")[1]}
              </legend>
              <div className="mt-2 flex flex-col gap-2">
                {[0, 2].map((start) => (
                  <div key={start} className="flex gap-2">
                    {TIME_SLOTS.slice(start, start + 2).map((slot) => {
                      const selected = (draft.slots[d.key] ?? []).includes(
                        slot,
                      );
                      return (
                        <TimeChip
                          key={slot}
                          selected={selected}
                          onClick={() => toggleSlot(d.key, slot)}
                        >
                          {slotLabel(slot, lang)}
                        </TimeChip>
                      );
                    })}
                  </div>
                ))}
              </div>
              {(draft.slots[d.key] ?? []).length === 0 && (
                <p className="mt-2 text-[13px] leading-[18px] text-ink-secondary">
                  {t("review.pickTime", {
                    day: weekdayLabel(d.weekday, lang),
                  })}
                </p>
              )}
            </fieldset>
          ))}

          {draft.days.length > 0 && (
            <div
              className={
                hidePickupChips ? "hidden" : "flex flex-wrap gap-1.5"
              }
            >
              <SuggestionChip
                selected={chipMarked(TIME_SLOTS)}
                onClick={() => toggleChip(TIME_SLOTS)}
              >
                {t("review.anyTime")}
              </SuggestionChip>
              <SuggestionChip
                selected={chipMarked(["Morning · 9–12"])}
                onClick={() => toggleChip(["Morning · 9–12"])}
              >
                {t("review.mornings")}
              </SuggestionChip>
              <SuggestionChip
                selected={chipMarked(["Afternoon · 15–18"])}
                onClick={() => toggleChip(["Afternoon · 15–18"])}
              >
                {t("review.afternoons")}
              </SuggestionChip>
              <SuggestionChip
                selected={chipMarked(["Evening · 18–21"])}
                onClick={() => toggleChip(["Evening · 18–21"])}
              >
                {t("review.evenings")}
              </SuggestionChip>
            </div>
          )}

        </div>
        <ActionTray
          summary={trayText(draft.days, lang, pickupDays)}
          onContinue={next}
          continueDisabled={!step5Ready}
          onComposerSend={(text) => void askAssistant(text)}
        />
      </>
    )}
    </div>
  );
}
