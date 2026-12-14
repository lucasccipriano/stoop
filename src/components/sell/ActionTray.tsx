"use client";

import SellComposer from "@/components/sell/SellComposer";
import { useLanguage } from "@/context/LanguageContext";

/**
 * Floating action tray (Figma "Action tray" 93:7345, component 41:8407):
 * the bottom of a step in the sell flow — a hint and the one Primary
 * action above an Inset Composer, so people can confirm or tell Boxie
 * what to change. Surface card, rounded 28, padding 8, dock shadow,
 * 12px from the screen edges (px-3 inside a max-w-[560px] column).
 * The row is the summary (12px, secondary) + Continue, ink, 48px.
 * The composer inside is the 52px "tall" variant.
 *
 * Continue is olive (tile-olive #5F6B4C, white text) — the 4d
 * Confirm colour (Lucas, 2026-12-10) — not ink like the other
 * primary buttons.
 */
export default function ActionTray({
  summary,
  onContinue,
  continueDisabled = false,
  onComposerSend,
  onTakePhoto,
  onAddFromGallery,
}: {
  summary: string;
  onContinue: () => void;
  continueDisabled?: boolean;
  /** What the tray composer's Send does: the sell assistant
      answers and can change the draft (SellReview wires it). */
  onComposerSend: (text: string) => void;
  /** Photos step only: the composer's + opens the attach menu
      with these. Review steps leave them out, so the + stays
      inert there. */
  onTakePhoto?: () => void;
  onAddFromGallery?: () => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="fixed inset-x-0 bottom-[18px] z-40">
      <div className="mx-auto max-w-[560px] px-3">
        <div className="flex flex-col gap-1.5 rounded-[28px] bg-surface p-2 shadow-[0_-6px_12px_rgba(42,33,27,0.06)]">
          <div className="flex items-center gap-2 pb-0.5 pl-3 pr-1.5 pt-1">
            <p className="min-w-0 flex-1 truncate text-xs leading-4 text-ink-secondary">
              {summary}
            </p>
            <button
              type="button"
              onClick={onContinue}
              disabled={continueDisabled}
              className="bg-tile-olive transition-colors hover:bg-tile-olive/90 flex h-[50px] shrink-0 items-center justify-center rounded-full px-5 text-body font-semibold text-white disabled:opacity-40"
            >
              {t("tray.continue")}
            </button>
          </div>
          <SellComposer
            tall
            onSend={onComposerSend}
            onTakePhoto={onTakePhoto}
            onAddFromGallery={onAddFromGallery}
          />
        </div>
      </div>
    </div>
  );
}
