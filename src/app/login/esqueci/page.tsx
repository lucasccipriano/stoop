"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  AuthField,
  AuthPrimaryButton,
  AuthScreen,
  AuthSecondaryButton,
  useAuthClose,
} from "@/components/auth/AuthScreen";

/**
 * "Forgot password?" from A3. No screen is drawn in Figma, so this
 * follows the same A3 pattern: one email field, and the reset link
 * goes out by email (Supabase). The link lands on /auth/callback
 * and continues to /login/nova-senha.
 */
function ForgotInner() {
  const { t } = useLanguage();
  const { sendPasswordReset } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const close = useAuthClose();
  const returnTo = searchParams.get("returnTo") ?? "/";

  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [resent, setResent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t("auth.emailInvalid"));
      return;
    }
    setBusy(true);
    const result = await sendPasswordReset(email.trim());
    setBusy(false);
    if (result.error) {
      setError(t("auth.resetFailed"));
      return;
    }
    setSent(true);
  }

  async function onResend() {
    await sendPasswordReset(email.trim());
    setResent(true);
  }

  if (sent) {
    return (
      <AuthScreen
        title={t("auth.loginTitle")}
        heading={t("auth.checkEmail")}
        sub={t("auth.resetEmailBody", { email: email.trim() })}
        onClose={() => close(returnTo)}
        actions={
          <>
            <AuthSecondaryButton onClick={onResend}>
              {resent ? t("auth.linkResent") : t("auth.resendLink")}
            </AuthSecondaryButton>
            <button
              type="button"
              onClick={() =>
                router.push(
                  `/login?returnTo=${encodeURIComponent(returnTo)}`,
                )
              }
              className="self-center text-sm font-medium text-ink underline hover:text-ink-secondary"
            >
              {t("auth.backToLogin")}
            </button>
          </>
        }
      >
        <div />
      </AuthScreen>
    );
  }

  return (
    <form onSubmit={onSubmit} className="contents">
      <AuthScreen
        title={t("auth.loginTitle")}
        heading={t("auth.resetHeading")}
        sub={t("auth.resetSub")}
        onClose={() => close(returnTo)}
        actions={
          <AuthPrimaryButton disabled={busy}>
            {busy ? t("auth.sending") : t("auth.sendResetLink")}
          </AuthPrimaryButton>
        }
      >
        <AuthField
          label={t("auth.email")}
          type="email"
          autoComplete="email"
          placeholder="you@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error ?? undefined}
        />
      </AuthScreen>
    </form>
  );
}

export default function ForgotPage() {
  const { t } = useLanguage();
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-[15px] text-ink-secondary">
          {t("sell.loading")}
        </p>
      }
    >
      <ForgotInner />
    </Suspense>
  );
}
