"use client";

import { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  AuthField,
  AuthPrimaryButton,
  AuthScreen,
  AuthSecondaryButton,
  useAuthClose,
} from "@/components/auth/AuthScreen";
import { Notice } from "@/components/auth/Notice";

/**
 * New password, reached from the reset email via /auth/callback.
 * The recovery session is already active when this page opens; if
 * it is not (expired link), the user is sent back to request a
 * new one.
 */
function NewPasswordInner() {
  const { t } = useLanguage();
  const { loading, user, updatePassword } = useAuth();
  const router = useRouter();
  const close = useAuthClose();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (password.length < 8) {
      setError(t("auth.passwordWeak"));
      return;
    }
    if (password !== confirm) {
      setError(t("auth.passwordMismatch"));
      return;
    }
    setBusy(true);
    const result = await updatePassword(password);
    setBusy(false);
    if (result.error) {
      setError(t("auth.updateFailed"));
      return;
    }
    setDone(true);
  }

  if (!loading && !user) {
    return (
      <AuthScreen
        title={t("auth.loginTitle")}
        heading={t("auth.linkExpired")}
        sub={t("auth.linkExpiredBody")}
        onClose={() => close("/login")}
        actions={
          <AuthPrimaryButton onClick={() => router.push("/login/esqueci")}>
            {t("auth.sendResetLink")}
          </AuthPrimaryButton>
        }
      >
        <div />
      </AuthScreen>
    );
  }

  if (done) {
    return (
      <AuthScreen
        title={t("auth.loginTitle")}
        heading={t("auth.passwordUpdated")}
        sub={t("auth.passwordUpdatedBody")}
        onClose={() => close("/login")}
        actions={
          <AuthSecondaryButton onClick={() => router.push("/login")}>
            {t("auth.login")}
          </AuthSecondaryButton>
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
        heading={t("auth.newPasswordHeading")}
        sub={t("auth.newPasswordSub")}
        onClose={() => close("/login")}
        actions={
          <AuthPrimaryButton disabled={busy}>
            {busy ? t("auth.saving") : t("auth.savePassword")}
          </AuthPrimaryButton>
        }
      >
        <div className="flex flex-col gap-4">
          {error && (
            <Notice
              variant="error"
              eyebrow={t("auth.errorEyebrow")}
              title={t("auth.passwordWeakTitle")}
              body={error}
            />
          )}
          <AuthField
            label={t("auth.newPassword")}
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <AuthField
            label={t("auth.confirmPassword")}
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>
      </AuthScreen>
    </form>
  );
}

export default function NewPasswordPage() {
  const { t } = useLanguage();
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-[15px] text-ink-secondary">
          {t("sell.loading")}
        </p>
      }
    >
      <NewPasswordInner />
    </Suspense>
  );
}
