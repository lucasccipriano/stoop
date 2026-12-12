"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { BoxieMark, EyeIcon, EyeSlashIcon, XIcon } from "@/components/icons";
import { useLanguage } from "@/context/LanguageContext";

/**
 * Shared shell for the onboarding screens (Figma section A · Onboarding
 * & login: A3 Login, A4 location permission — and the A2 signup screens,
 * which Figma marks "FALTA TELA" and are built in this same pattern).
 *
 * Geometry from A3 (390×844): top bar 56px with a 44px surface X and a
 * centred 15px Semibold title; welcome block at y=130 (Boxie mark 96px,
 * heading 24px Medium, sub 15px secondary); form at y=334; actions
 * bottom-anchored at y=694 (two 56px full-width buttons, 10px gap).
 * The page column is 560px max like the rest of the prototype, with
 * 20px side margins as drawn.
 */
export function AuthScreen({
  title,
  heading,
  sub,
  onClose,
  children,
  actions,
}: {
  title?: string;
  heading: string;
  sub?: string;
  onClose: () => void;
  children: ReactNode;
  actions: ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-[560px] flex-col px-5">
      <header className="relative flex h-14 shrink-0 items-center">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink hover:bg-line-subtle"
        >
          <XIcon className="h-5 w-5" />
        </button>
        {title && (
          <h2 className="pointer-events-none absolute inset-x-0 text-center text-[15px] font-semibold leading-5 text-ink">
            {title}
          </h2>
        )}
      </header>

      <div className="flex flex-1 flex-col">
        <div className="flex flex-col items-center pt-7">
          <BoxieMark size={96} />
          <h1 className="mt-6 text-center text-2xl font-medium leading-[30px] tracking-[-0.48px] text-ink">
            {heading}
          </h1>
          {sub && (
            <p className="mt-2 max-w-[342px] text-center text-[15px] leading-[22px] text-ink-secondary">
              {sub}
            </p>
          )}
        </div>

        <div className="mt-8 flex flex-col">{children}</div>
      </div>

      <div className="flex shrink-0 flex-col gap-2.5 pb-7 pt-6">
        {actions}
      </div>
    </div>
  );
}

/** Primary (ink) and secondary (white, bordered) full-width buttons. */
export function AuthPrimaryButton({
  children,
  onClick,
  type = "submit",
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "submit" | "button";
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="flex h-14 w-full items-center justify-center rounded-full bg-ink px-6 text-base font-semibold text-white hover:bg-ink/90 disabled:opacity-40"
    >
      {children}
    </button>
  );
}

export function AuthSecondaryButton({
  children,
  onClick,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "submit" | "button";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="flex h-14 w-full items-center justify-center rounded-full border border-line bg-white px-6 text-base font-semibold text-ink hover:bg-surface"
    >
      {children}
    </button>
  );
}

/**
 * Field (HF/Campo, 57:1437): 12px secondary label, 52px surface box,
 * 16px radius, 16px side padding, 15px text / tertiary placeholder.
 */
export function AuthField({
  label,
  error,
  ...inputProps
}: {
  label: string;
  error?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const { t } = useLanguage();
  // Password visibility (Lucas, 2026-12-10): every password
  // field gets an eye toggle. The button keeps focus in the
  // field (mousedown is swallowed) and the value never leaves
  // the input — only its type flips between password and text.
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = inputProps.type === "password";
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs leading-4 text-ink-secondary">{label}</span>
      <span
        className={`auth-field flex h-[52px] items-center rounded-2xl border bg-surface pl-4 focus-within:border-accent ${
          isPassword ? "pr-2" : "pr-4"
        } ${error ? "border-[#c0392b]" : "border-line"}`}
      >
        <input
          {...inputProps}
          type={isPassword && showPassword ? "text" : inputProps.type}
          className="min-w-0 flex-1 bg-transparent text-[15px] leading-[22px] text-ink outline-none placeholder:text-ink-tertiary"
        />
        {isPassword && (
          <button
            type="button"
            aria-label={
              showPassword ? t("auth.hidePassword") : t("auth.showPassword")
            }
            aria-pressed={showPassword}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setShowPassword((v) => !v)}
            className="flex h-10 w-5 shrink-0 items-center justify-center rounded-full text-ink-secondary hover:bg-line-subtle hover:text-ink"
          >
            {showPassword ? (
              <EyeSlashIcon className="h-5 w-5" />
            ) : (
              <EyeIcon className="h-5 w-5" />
            )}
          </button>
        )}
      </span>
      {error && (
        <span className="text-[13px] leading-[18px] text-[#c0392b]">
          {error}
        </span>
      )}
    </label>
  );
}

/**
 * Helper for pages that need the router for the X / returnTo logic.
 * The X is a back button (Lucas, 2026-12-10): it returns to the
 * previous screen when there is one. Pushing the return
 * destination instead would loop for gated destinations — a guest
 * sent to login from Saved would land straight back on login.
 * With no history to go back to (direct link, fresh tab), it
 * pushes the return destination, or home.
 * Exception: the location screen does NOT use this — going back
 * from there lands on /login, whose redirect sends a logged-in
 * user straight back to the location screen.
 */
export function useAuthClose(fallback = "/") {
  const router = useRouter();
  return (returnTo?: string | null) => {
    const dest =
      returnTo && returnTo.startsWith("/") ? returnTo : fallback;
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(dest);
    }
  };
}
