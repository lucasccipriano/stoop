"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpIcon, CameraIcon, PhotoIcon, PlusIcon } from "@/components/icons";
import { useLanguage } from "@/context/LanguageContext";

/**
 * Composer as drawn in the "Typing to sell" flow (5a/7a/14a/15a):
 * 48px (52px inside the action tray), white, 1px border #E6DED3, radius
 * full, soft shadow, attach (+) in a 40px surface circle, placeholder
 * "Ask Boxie anything", and — unlike the Home/Boxie composer — an ink
 * Send circle (40px, white up-arrow) that is always visible, not a mic
 * that swaps in when typing.
 *
 * Attach menu (Lucas, 2026-12-10): on the photos step the + opens
 * a dropdown to take a photo or add one from the gallery. The
 * handlers come from the photos step; anywhere else (review
 * steps, analysing) the + stays inert, as before.
 */
export default function SellComposer({
  onSend,
  placeholder,
  floating = false,
  tall = false,
  onTakePhoto,
  onAddFromGallery,
}: {
  onSend: (text: string) => void;
  /** Overrides the default "Ask Boxie anything" placeholder. */
  placeholder?: string;
  /** Floating 24px above the bottom, centred, max 358px wide. */
  floating?: boolean;
  /** 52px tall variant used inside the pickup action tray (15a). */
  tall?: boolean;
  /** Photos step only: the + opens the attach menu with these. */
  onTakePhoto?: () => void;
  onAddFromGallery?: () => void;
}) {
  const { t } = useLanguage();
  // Translated default; an explicit placeholder prop still wins.
  const shownPlaceholder = placeholder ?? t("composer.ask");
  const [value, setValue] = useState("");
  const [attachOpen, setAttachOpen] = useState(false);
  const hasAttach = Boolean(onTakePhoto || onAddFromGallery);

  // Escape closes the attach menu.
  useEffect(() => {
    if (!attachOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAttachOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [attachOpen]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const text = value.trim();
    if (!text) return;
    setValue("");
    onSend(text);
  }

  return (
    <form
      onSubmit={submit}
      className={
        floating
          ? "absolute bottom-6 left-1/2 w-[calc(100%-32px)] max-w-[358px] -translate-x-1/2"
          : "w-full"
      }
    >
      {/* The active border is on the pill itself (Lucas,
          2026-12-11): focus-within draws it when the input is
          focused; the global outline inside is suppressed in
          globals.css (see .sell-composer). */}
      <div
        className={`sell-composer relative flex items-center gap-1 rounded-full border border-line bg-white p-1 shadow-[0_6px_10px_rgba(42,33,27,0.06)] focus-within:border-accent ${
          tall ? "h-[52px]" : "h-12"
        }`}
      >
        <button
          type="button"
          aria-label={t("composer.attach")}
          aria-expanded={hasAttach ? attachOpen : undefined}
          onClick={
            hasAttach ? () => setAttachOpen((o) => !o) : undefined
          }
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface text-ink hover:bg-line-subtle"
        >
          <PlusIcon
            className={`h-5 w-5 transition-transform ${attachOpen ? "rotate-45" : ""}`}
          />
        </button>
        {attachOpen && (
          <>
            {/* Tap elsewhere closes the menu. */}
            <button
              type="button"
              aria-label={t("composer.closeAttach")}
              tabIndex={-1}
              onClick={() => setAttachOpen(false)}
              className="fixed inset-0 z-40 cursor-default"
            />
            <div
              role="menu"
              className="absolute bottom-[calc(100%+8px)] left-0 z-50 w-[248px] rounded-[20px] border border-line bg-white p-1.5 shadow-[0_12px_28px_rgba(42,33,27,0.16)]"
            >
              {onTakePhoto && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAttachOpen(false);
                    onTakePhoto();
                  }}
                  className="flex h-12 w-full items-center gap-3 rounded-2xl px-3 text-left text-[15px] font-medium leading-[22px] text-ink hover:bg-surface"
                >
                  <CameraIcon className="h-5 w-5 shrink-0" />
                  {t("composer.takePhoto")}
                </button>
              )}
              {onAddFromGallery && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAttachOpen(false);
                    onAddFromGallery();
                  }}
                  className="flex h-12 w-full items-center gap-3 rounded-2xl px-3 text-left text-[15px] font-medium leading-[22px] text-ink hover:bg-surface"
                >
                  <PhotoIcon className="h-5 w-5 shrink-0" />
                  {t("composer.fromGallery")}
                </button>
              )}
            </div>
          </>
        )}
        <label htmlFor="sell-composer-input" className="sr-only">
          {shownPlaceholder}
        </label>
        <input
          id="sell-composer-input"
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={shownPlaceholder}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent px-2 text-[15px] leading-[22px] text-ink placeholder:text-ink-tertiary focus:outline-none"
        />
        <button
          type="submit"
          aria-label={t("composer.send")}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-white hover:bg-ink/90"
        >
          <ArrowUpIcon className="h-5 w-5" />
        </button>
      </div>
    </form>
  );
}
