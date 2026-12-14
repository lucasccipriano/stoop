"use client";

import { useState, type FormEvent } from "react";
import { ArrowRightIcon, ArrowUpIcon, MicIcon, PlusIcon } from "@/components/icons";
import { useLanguage } from "@/context/LanguageContext";

/**
 * Composer from DS 3.0 (Apple HIG): 52 high, pill (radius 26),
 * white, 1px separator border. Placeholder/input = Body 17.
 * Send = 32px tint circle (44px hit area). The app also carries
 * a + attach button at the left and a mic in the empty state —
 * DS 3.0 draws send only (see ds3-mapping.md gaps); both stay
 * because the flows use them.
 * Variant "conversation" (2d–5e): no mic — the right button is
 * always a fill circle with a right arrow.
 */
export default function Composer({
  onSend,
  placeholder,
  floating = false,
  showAttach = true,
  variant = "default",
  fullWidth = false,
}: {
  onSend: (text: string) => void;
  placeholder?: string;
  floating?: boolean;
  showAttach?: boolean;
  variant?: "default" | "conversation";
  /** Full width of the caller's container (Lucas, 2026-12-11):
   *  the conversation composer stretches edge to edge (16px
   *  side padding from the caller) instead of capping at the
   *  Figma 358px. */
  fullWidth?: boolean;
}) {
  const { t } = useLanguage();
  // Default placeholder only — a caller-supplied placeholder wins.
  const ph = placeholder ?? t("composer.ask");
  const [value, setValue] = useState("");
  const typing = value.trim().length > 0;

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
          : fullWidth
            ? "w-full"
            : "w-full max-w-[358px]"
      }
    >
      {/* The active border is on the pill itself (Lucas,
          2026-12-11): focus-within draws it when the input is
          focused; the global outline inside is suppressed in
          globals.css (see .composer). */}
      <div className="composer glass-regular flex h-[52px] items-center gap-1 rounded-full border border-glass-edge px-1 focus-within:border-accent">
        {showAttach && (
          <button
            type="button"
            aria-label={t("composer.attach")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-fill"
          >
            <PlusIcon className="h-6 w-6" />
          </button>
        )}
        <label htmlFor="composer-input" className="sr-only">
          {ph}
        </label>
        <input
          id="composer-input"
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={ph}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent px-1 text-body text-ink placeholder:text-ink-tertiary focus:outline-none"
        />
        {variant === "conversation" ? (
          <button
            type="submit"
            aria-label={t("composer.send")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-fill transition-colors hover:bg-line">
              <ArrowRightIcon className="h-4 w-4" />
            </span>
          </button>
        ) : typing ? (
          <button
            type="submit"
            aria-label={t("composer.send")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent transition-colors hover:bg-accent-pressed">
              <ArrowUpIcon className="h-4 w-4" />
            </span>
          </button>
        ) : (
          <button
            type="button"
            aria-label={t("composer.dictate")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-fill"
          >
            <MicIcon className="h-5 w-5" />
          </button>
        )}
      </div>
    </form>
  );
}
