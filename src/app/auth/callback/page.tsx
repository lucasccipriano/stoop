"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";

/**
 * Email-link callback (signup confirmation + password recovery).
 * Supabase sends the user here with ?code=…&next=…; the code is
 * exchanged for a session in the browser (the session lives in
 * localStorage with the plain supabase-js client), then the user
 * continues to `next` — /localizacao after signup, /login/nova-senha
 * after a password reset.
 */
function CallbackInner() {
  const { t } = useLanguage();
  const { loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  // Activation failures get their own feedback instead of one
  // "link expired" screen for everything: an invalid/used code,
  // a network failure while exchanging it, and a missing Supabase
  // setup are three different cases.
  const [error, setError] = useState<"invalid" | "network" | null>(null);

  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/localizacao";
  const notConfigured = !getSupabase();
  const missing = !code;

  useEffect(() => {
    if (loading || missing || notConfigured) return;
    const supabase = getSupabase();
    if (!supabase || !code) return;
    let alive = true;
    supabase.auth
      .exchangeCodeForSession(code)
      .then(({ error }) => {
        if (!alive) return;
        if (error) {
          setError("invalid");
          return;
        }
        router.replace(next.startsWith("/") ? next : "/localizacao");
      })
      .catch(() => {
        if (alive) setError("network");
      });
    return () => {
      alive = false;
    };
  }, [loading, missing, notConfigured, code, next, router]);

  if (notConfigured) {
    return (
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-[560px] flex-col items-center justify-center gap-4 px-5 text-center">
        <p className="text-title-2 font-semibold text-ink">
          {t("auth.setupTitle")}
        </p>
        <p className="text-[15px] leading-[22px] text-ink-secondary">
          {t("auth.setupBody")}
        </p>
        <button
          type="button"
          onClick={() => router.push("/login")}
          className="bg-ink transition-colors hover:bg-ink/90 flex h-[50px] items-center justify-center rounded-full px-5 text-body font-semibold text-white"
        >
          {t("auth.login")}
        </button>
      </div>
    );
  }

  if (missing || error) {
    const isNetwork = error === "network";
    return (
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-[560px] flex-col items-center justify-center gap-4 px-5 text-center">
        <p className="text-title-2 font-semibold text-ink">
          {t(isNetwork ? "auth.networkErrorTitle" : "auth.linkInvalid")}
        </p>
        <p className="text-[15px] leading-[22px] text-ink-secondary">
          {t(isNetwork ? "auth.networkError" : "auth.linkInvalidBody")}
        </p>
        <button
          type="button"
          onClick={() => router.push("/login")}
          className="bg-ink transition-colors hover:bg-ink/90 flex h-[50px] items-center justify-center rounded-full px-5 text-body font-semibold text-white"
        >
          {t("auth.login")}
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-[560px] flex-col items-center justify-center px-5">
      <p className="text-[15px] leading-[22px] text-ink-secondary">
        {t("auth.confirming")}
      </p>
    </div>
  );
}

export default function AuthCallbackPage() {
  const { t } = useLanguage();
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-[15px] text-ink-secondary">
          {t("sell.loading")}
        </p>
      }
    >
      <CallbackInner />
    </Suspense>
  );
}
