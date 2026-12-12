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
import { Notice } from "@/components/auth/Notice";

/**
 * A2 · Criar conta (Screens 2.0, 2022:2191). Figma has no drawn
 * screens for this flow ("FALTA TELA"), only the diagram, so the
 * form follows the A3 login pattern and the flow's own spec:
 *
 * Fields: username, nome completo, data de nascimento, e-mail, senha.
 * Inline errors: username em uso, e-mail já cadastrado, senha fraca,
 * dado mínimo. The account only becomes active after the person
 * clicks the link sent by email ("Verifique seu e-mail", with
 * resend and fix-email), and the link expires (24 h).
 */
function SignupInner() {
  const { t } = useLanguage();
  const { configured, signUp, resendConfirmation, isUsernameAvailable } =
    useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const close = useAuthClose();
  const returnTo = searchParams.get("returnTo") ?? "/";

  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [resent, setResent] = useState(false);
  // Form-level failure as a code, not a message: each case gets
  // its own title + body below, instead of the old single
  // "signup failed" title for everything.
  const [formError, setFormError] = useState<string | null>(null);
  const formErrorCopy =
    formError === "rate-limited"
      ? { title: t("auth.rateLimitedTitle"), body: t("auth.rateLimited") }
      : formError === "network-error"
        ? { title: t("auth.networkErrorTitle"), body: t("auth.networkError") }
        : formError === "resend-failed"
          ? { title: t("auth.resendFailedTitle"), body: t("auth.resendFailed") }
          : formError === "signup-failed"
            ? {
                title: t("auth.signupFailedTitle"),
                body: t("auth.signupFailed"),
              }
            : null;

  function validate(): boolean {
    const next: Record<string, string> = {};
    const clean = username.trim().toLowerCase();
    if (!clean) next.username = t("auth.required");
    else if (!/^[a-z0-9_]{3,20}$/.test(clean))
      next.username = t("auth.usernameFormat");
    if (!fullName.trim()) next.fullName = t("auth.required");
    if (!birthDate) next.birthDate = t("auth.required");
    else if (new Date(birthDate) >= new Date())
      next.birthDate = t("auth.birthDatePast");
    if (!email.trim()) next.email = t("auth.required");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = t("auth.emailInvalid");
    if (!password) next.password = t("auth.required");
    else if (password.length < 8) next.password = t("auth.passwordWeak");
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setFormError(null);
    if (!validate()) return;
    setBusy(true);
    const clean = username.trim().toLowerCase();
    if (!(await isUsernameAvailable(clean))) {
      setBusy(false);
      setErrors((prev) => ({
        ...prev,
        username: t("auth.usernameTaken"),
      }));
      return;
    }
    const result = await signUp(
      {
        username: clean,
        fullName: fullName.trim(),
        birthDate,
        email: email.trim(),
        password,
      },
      `/localizacao?returnTo=${encodeURIComponent(returnTo)}`,
    );
    setBusy(false);
    if (result.error) {
      if (result.error === "email-registered") {
        setErrors((prev) => ({ ...prev, email: t("auth.emailRegistered") }));
        return;
      }
      setFormError(result.error);
      return;
    }
    setSent(true);
  }

  async function onResend() {
    // A failed resend must not claim the link was sent: before
    // this fix it always showed "link resent", even on a 429.
    const result = await resendConfirmation(
      email.trim(),
      `/localizacao?returnTo=${encodeURIComponent(returnTo)}`,
    );
    if (result.error) {
      setFormError(result.error);
      return;
    }
    setFormError(null);
    setResent(true);
  }

  if (sent) {
    return (
      <AuthScreen
        title={t("auth.signupTitle")}
        heading={t("auth.checkEmail")}
        sub={t("auth.checkEmailBody", { email: email.trim() })}
        onClose={() => close(returnTo)}
        actions={
          <>
            <AuthSecondaryButton onClick={onResend}>
              {resent ? t("auth.linkResent") : t("auth.resendLink")}
            </AuthSecondaryButton>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="self-center text-sm font-medium text-ink underline hover:text-ink-secondary"
            >
              {t("auth.fixEmail")}
            </button>
          </>
        }
      >
        {formError === "not-configured" ? (
          <Notice
            variant="info"
            eyebrow={t("auth.setupEyebrow")}
            title={t("auth.setupTitle")}
            body={t("auth.setupBody")}
          />
        ) : formErrorCopy ? (
          <Notice
            variant="error"
            eyebrow={t("auth.errorEyebrow")}
            title={formErrorCopy.title}
            body={formErrorCopy.body}
          />
        ) : (
          <div />
        )}
      </AuthScreen>
    );
  }

  return (
    <form onSubmit={onSubmit} className="contents">
      <AuthScreen
        title={t("auth.signupTitle")}
        heading={t("auth.signupHeading")}
        sub={t("auth.signupSub")}
        onClose={() => close(returnTo)}
        actions={
          <AuthPrimaryButton disabled={busy}>
            {busy ? t("auth.creatingAccount") : t("auth.createAccountBtn")}
          </AuthPrimaryButton>
        }
      >
        <div className="flex flex-col gap-4">
          {!configured && formError !== "not-configured" && (
            <Notice
              variant="info"
              eyebrow={t("auth.setupEyebrow")}
              title={t("auth.setupTitle")}
              body={t("auth.setupBody")}
            />
          )}
          {formError === "not-configured" ? (
            <Notice
              variant="info"
              eyebrow={t("auth.setupEyebrow")}
              title={t("auth.setupTitle")}
              body={t("auth.setupBody")}
            />
          ) : formErrorCopy ? (
            <Notice
              variant="error"
              eyebrow={t("auth.errorEyebrow")}
              title={formErrorCopy.title}
              body={formErrorCopy.body}
            />
          ) : null}
          <AuthField
            label={t("auth.username")}
            type="text"
            autoComplete="username"
            placeholder="marta_silva"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            error={errors.username}
          />
          <AuthField
            label={t("auth.fullName")}
            type="text"
            autoComplete="name"
            placeholder={t("auth.fullNamePlaceholder")}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            error={errors.fullName}
          />
          <AuthField
            label={t("auth.birthDate")}
            type="date"
            autoComplete="bday"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            error={errors.birthDate}
          />
          <AuthField
            label={t("auth.email")}
            type="email"
            autoComplete="email"
            placeholder="you@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />
          <AuthField
            label={t("auth.password")}
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
          />
          <button
            type="button"
            onClick={() =>
              router.push(
                `/login?returnTo=${encodeURIComponent(returnTo)}`,
              )
            }
            className="self-start text-sm font-medium text-ink underline hover:text-ink-secondary"
          >
            {t("auth.haveAccount")}
          </button>
        </div>
      </AuthScreen>
    </form>
  );
}

export default function SignupPage() {
  const { t } = useLanguage();
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-[15px] text-ink-secondary">
          {t("sell.loading")}
        </p>
      }
    >
      <SignupInner />
    </Suspense>
  );
}
