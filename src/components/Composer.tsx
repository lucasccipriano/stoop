"use client";

import { useState, type FormEvent } from "react";
import { ArrowRightIcon, ArrowUpIcon, MicIcon, PlusIcon } from "@/components/icons";
import { useLanguage } from "@/context/LanguageContext";

/**
 * Composer from the Figma UI file: 358×48, white, 1px border #E8E5E2,
 * radius full, padding 4, no shadow. Empty state: + attach (left),
 * placeholder "Ask Boxie anything", mic (right). Typing state: mic
 * swaps for an ink send button with a white up-arrow.
 * Variant "conversation" (2d–5e): no mic — the right button is always
 * a surface circle with a right arrow, as drawn on every 2d–5e screen.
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
      <div className="composer flex items-center gap-1 rounded-full border border-line-focus bg-white p-1 focus-within:border-accent">
        {showAttach && (
          <button
            type="button"
            aria-label={t("composer.attach")}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink hover:bg-line-subtle"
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
          className="min-w-0 flex-1 bg-transparent px-1 text-[15px] leading-[22px] text-ink placeholder:text-ink-tertiary focus:outline-none"
        />
        {variant === "conversation" ? (
          <button
            type="submit"
            aria-label={t("composer.send")}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface text-ink hover:bg-line-subtle"
          >
            <ArrowRightIcon className="h-5 w-5" />
          </button>
        ) : typing ? (
          <button
            type="submit"
            aria-label={t("composer.send")}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-white hover:bg-ink/90"
          >
            <ArrowUpIcon className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            aria-label={t("composer.dictate")}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink hover:bg-line-subtle"
          >
            <MicIcon className="h-5 w-5" />
          </button>
        )}
      </div>
    </form>
  );
}
