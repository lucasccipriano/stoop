"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { nextAfterLogin, returnToAfterLogout } from "@/lib/auth-flow";
import {
  AuthField,
  AuthPrimaryButton,
  AuthScreen,
  AuthSecondaryButton,
  useAuthClose,
} from "@/components/auth/AuthScreen";
import { Notice } from "@/components/auth/Notice";

/**
 * A3 · Login (63:1359) + A3b · Login com erro (63:1445).
 *
 * "Log in to message {seller}" — the seller name comes from the
 * listing the user came from (returnTo=/anuncio/{id}); without a
 * listing it falls back to the generic heading. Wrong credentials
 * show the A3b error notice ("Wrong email or password — Just signed
 * up? Activate your account from the link we emailed you.").
 * "Create account" goes to the A2 signup form.
 */
function LoginInner() {
  const { t, lang } = useLanguage();
  const { loading, user, profile, locationStatus, signIn, resendConfirmation } =
    useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const close = useAuthClose();
  const returnTo = searchParams.get("returnTo") ?? "/";
  const seller = searchParams.get("seller") ?? "";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);
  // The activation resend on this screen used to claim success
  // even when it failed (same bug as the signup screen): a 429 or
  // a network failure now shows its own feedback instead.
  const [resendError, setResendError] = useState<string | null>(null);

  // Already logged in (e.g. back button): skip straight ahead.
  // Wait for the profile (not just the user): the profile load
  // lags the session by a query, and deciding from the
  // pre-load "undecided" would send a returning user to the
  // location screen again (Lucas, 2026-12-11). The profile is
  // created on first session, so it is set whenever a user is.
  useEffect(() => {
    if (!loading && user && profile) {
      router.replace(nextAfterLogin(locationStatus, returnTo));
    }
  }, [loading, user, profile, locationStatus, returnTo, router]);

  const canSubmit = identifier.trim() !== "" && password !== "";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setResent(false);
    setResendError(null);
    if (!identifier.trim() || !password) {
      setError("invalid-credentials");
      return;
    }
    setBusy(true);
    const result = await signIn({ identifier, password });
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    // Use the location status signIn just loaded (Lucas,
    // 2026-12-11): the context value in this closure is still
    // the pre-login "undecided", which sent every login to the
    // location screen. With the fresh status, the screen shows
    // only on the first login; "granted"/"declined" go straight
    // back.
    // Fresh login after a logout (Lucas, 2026-12-11): from a
    // bottom-nav tab the user goes home, not back to the tab.
    // Only on success, so a failed attempt keeps the flag for
    // the retry.
    router.push(
      nextAfterLogin(
        result.locationStatus ?? locationStatus,
        returnToAfterLogout(returnTo),
      ),
    );
  }

  async function onResend() {
    if (!identifier.includes("@")) return;
    setResendError(null);
    const result = await resendConfirmation(identifier.trim());
    if (result.error) {
      setResendError(result.error);
      return;
    }
    setResent(true);
  }

  const heading =
    seller && lang === "en"
      ? `Log in to message ${seller}`
      : seller
        ? `Inicia sessão para enviar mensagem a ${seller}`
        : t("auth.loginHeading");

  return (
    <form onSubmit={onSubmit} className="contents">
      <AuthScreen
        title={t("auth.loginTitle")}
        heading={heading}
        sub={t("auth.loginSub")}
        onClose={() => close(returnTo)}
        actions={
          <>
            <AuthPrimaryButton disabled={busy || !canSubmit}>
              {busy ? t("auth.loggingIn") : t("auth.login")}
            </AuthPrimaryButton>
            <AuthSecondaryButton
              onClick={() =>
                router.push(
                  `/criar-conta?returnTo=${encodeURIComponent(returnTo)}`,
                )
              }
            >
              {t("auth.createAccount")}
            </AuthSecondaryButton>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          {error === "not-configured" && (
            <Notice
              variant="info"
              eyebrow={t("auth.setupEyebrow")}
              title={t("auth.setupTitle")}
              body={t("auth.setupBody")}
            />
          )}
          {error === "invalid-credentials" && (
            <Notice
              variant="error"
              eyebrow={t("auth.errorEyebrow")}
              title={t("auth.wrongCredentials")}
              body={t("auth.wrongCredentialsBody")}
            />
          )}
          {error === "email-not-confirmed" && (
            <Notice
              variant="info"
              eyebrow={t("auth.infoEyebrow")}
              title={t("auth.notConfirmed")}
              body={t("auth.notConfirmedBody")}
            />
          )}
          {error === "email-not-confirmed" && identifier.includes("@") && (
            <button
              type="button"
              onClick={onResend}
              className="self-start text-sm font-medium text-ink underline hover:text-ink-secondary"
            >
              {resent ? t("auth.linkResent") : t("auth.resendLink")}
            </button>
          )}
          {resendError === "not-configured" ? (
            <Notice
              variant="info"
              eyebrow={t("auth.setupEyebrow")}
              title={t("auth.setupTitle")}
              body={t("auth.setupBody")}
            />
          ) : resendError ? (
            <Notice
              variant="error"
              eyebrow={t("auth.errorEyebrow")}
              title={t(
                resendError === "rate-limited"
                  ? "auth.rateLimitedTitle"
                  : resendError === "network-error"
                    ? "auth.networkErrorTitle"
                    : "auth.resendFailedTitle",
              )}
              body={t(
                resendError === "rate-limited"
                  ? "auth.rateLimited"
                  : resendError === "network-error"
                    ? "auth.networkError"
                    : "auth.resendFailed",
              )}
            />
          ) : null}
          <AuthField
            label={t("auth.emailOrUsername")}
            type="text"
            autoComplete="username"
            placeholder="you@email.com"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />
          <AuthField
            label={t("auth.password")}
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Link
            href={`/login/esqueci?returnTo=${encodeURIComponent(returnTo)}`}
            className="self-start text-[15px] font-medium leading-[22px] text-ink hover:underline"
          >
            {t("auth.forgotPassword")}
          </Link>
        </div>
      </AuthScreen>
    </form>
  );
}

export default function LoginPage() {
  const { t } = useLanguage();
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-[15px] text-ink-secondary">
          {t("sell.loading")}
        </p>
      }
    >
      <LoginInner />
    </Suspense>
  );
}
