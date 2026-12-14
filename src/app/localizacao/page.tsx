"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { withSignedIn } from "@/lib/auth-flow";
import {
  locationBlocker,
  requestCurrentPosition,
} from "@/lib/geolocation";
import {
  AuthPrimaryButton,
  AuthScreen,
  AuthSecondaryButton,
} from "@/components/auth/AuthScreen";
import { Notice } from "@/components/auth/Notice";

/**
 * A4 · Permissão de localização (63:1541) + A4b · Recusou a permissão
 * (63:1613).
 *
 * "Allow location" asks the browser for the real position and saves
 * it on the profile (latitude/longitude + status "granted"). "Not
 * now" — or a denied browser prompt — shows A4b ("No problem! …
 * You can turn it on later — Go to You › Settings › Location
 * whenever you like."), and Continue saves "declined". Both end
 * back at the listing (A5) with the "You're in" toast flag.
 */
function LocationInner() {
  const { t } = useLanguage();
  const { loading, user, setLocation } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo") ?? "/";
  // The X here pushes the return destination directly instead of
  // going back: back would land on /login, whose redirect sends a
  // logged-in user straight back to this location screen.
  const closeTo = () => {
    router.push(returnTo.startsWith("/") ? returnTo : "/");
  };
  const [declined, setDeclined] = useState(false);
  // True when the failure is the insecure test address (the
  // phone over http): the declined screen then explains the
  // real cause instead of the generic "turn it on later".
  const [insecure, setInsecure] = useState(false);
  const [busy, setBusy] = useState(false);

  // Location only makes sense with an account: without a session,
  // send the user to login first (keeping the return trip).
  useEffect(() => {
    if (!loading && !user) {
      router.replace(
        `/login?returnTo=${encodeURIComponent(`/localizacao?returnTo=${encodeURIComponent(returnTo)}`)}`,
      );
    }
  }, [loading, user, returnTo, router]);

  async function finish() {
    router.push(withSignedIn(returnTo));
  }

  async function onAllow() {
    if (busy) return;
    setBusy(true);
    // Shared helper (lib/geolocation): 30s per attempt, one
    // retry on timeout; null on denial/unavailable.
    const pos = await requestCurrentPosition();
    if (!pos) {
      setBusy(false);
      setInsecure(locationBlocker() === "insecure");
      setDeclined(true);
      return;
    }
    await setLocation("granted", {
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
    });
    setBusy(false);
    finish();
  }

  async function onContinue() {
    if (busy) return;
    setBusy(true);
    await setLocation("declined");
    setBusy(false);
    finish();
  }

  if (declined) {
    return (
      <AuthScreen
        heading={t("auth.noProblem")}
        sub={t("auth.noProblemSub")}
        onClose={closeTo}
        actions={
          <AuthPrimaryButton onClick={onContinue} disabled={busy}>
            {t("auth.continue")}
          </AuthPrimaryButton>
        }
      >
        <Notice
          variant="info"
          eyebrow={t("auth.infoEyebrow")}
          title={t("auth.turnOnLater")}
          body={t(
            insecure
              ? "auth.locationInsecureBody"
              : "auth.turnOnLaterBody",
          )}
        />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      heading={t("auth.locationHeading")}
      sub={t("auth.locationSub")}
      onClose={closeTo}
      actions={
        <>
          <AuthPrimaryButton onClick={onAllow} disabled={busy}>
            {busy ? t("auth.locating") : t("auth.allowLocation")}
          </AuthPrimaryButton>
          <AuthSecondaryButton onClick={() => setDeclined(true)}>
            {t("auth.notNow")}
          </AuthSecondaryButton>
        </>
      }
    >
      <div />
    </AuthScreen>
  );
}

export default function LocationPage() {
  const { t } = useLanguage();
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-[15px] text-ink-secondary">
          {t("sell.loading")}
        </p>
      }
    >
      <LocationInner />
    </Suspense>
  );
}
