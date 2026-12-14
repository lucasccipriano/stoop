"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  NavRow,
  Overline,
  SettingRow,
  Toggle,
  TopBar,
} from "../_components";
import { useAuth } from "@/context/AuthContext";
import { markJustLoggedOut } from "@/lib/auth-flow";
import {
  locationBlocker,
  requestCurrentPosition,
} from "@/lib/geolocation";
import { resolvePlaceName } from "@/lib/reverse-geocode";
import { useLanguage } from "@/context/LanguageContext";
import type { Lang } from "@/lib/i18n";

const LANGUAGES: { value: Lang; label: string }[] = [
  { value: "pt", label: "Português" },
  { value: "en", label: "English" },
];

/** The slider range is not labelled in Figma; the geometry pins it
 * down — the fill is 33px of a 318px track (≈10%) with the knob
 * centred at 33px, consistent with 0–30 km for the drawn 3 km. */
const DISTANCE_MAX_KM = 30;

/**
 * 5e · Configurações (111:11007): privacy toggles (drawn On), the
 * Distance card with a 3 km slider and a "further away" toggle, Boxie
 * settings, More. The toggles switch; the slider sets the maximum
 * distance. "What Boxie knows" has no screen in Figma, so it has no
 * destination yet. "Log out" signs the account out (Supabase Auth);
 * logged out, the row becomes "Log in" instead.
 *
 * 5e vs the L5 build: the "Search radius" chips are gone — replaced
 * by the Distance card; the gaps are 24px between sections (8px
 * within); margins stay 20px. The Language section is not in Figma
 * (added 2026-12-09 at Lucas's request) and stays as-is. The slider
 * range (0–30 km) is inferred from the drawn fill — flag it to Lucas.
 *
 * Language section: Português / English, persisted in localStorage
 * (`stoops:lang`) via the LanguageProvider. The language names stay
 * in their own language in both locales.
 */
export default function PerfilConfiguracoesPage() {
  const { t, lang, setLang } = useLanguage();
  const { user, signOut, locationStatus, setLocation, profile } = useAuth();
  const router = useRouter();
  const [distanceKm, setDistanceKm] = useState(3);
  // "Use my location" is real (Lucas, 2026-12-11): the switch
  // mirrors the profile's location_status. Turning it on asks
  // the browser for the current position (the shared helper,
  // same as onboarding) and saves it; a failure keeps it off
  // and shows the error line. Turning it off saves "declined".
  // Before, the toggle was decorative — it never asked for
  // anything, which is why "the location isn't picked up".
  const [locBusy, setLocBusy] = useState(false);
  // The failure line says WHY: "insecure" (the phone over the
  // http LAN/hotspot address — no geolocation exists there, so
  // "try again" would never work) gets its own honest message.
  const [locError, setLocError] = useState<"generic" | "insecure" | null>(
    null,
  );
  const locationOn = locationStatus === "granted";
  // Detected place (Lucas, 2026-12-12: "mostra o bairro
  // detetado nas Definições" + "pega a localização atual"):
  // after a capture, show WHERE the fix landed and how coarse
  // it was, so a bad fix is visible before it poisons a
  // listing's pickup map. `freshFix` is this session's capture
  // (place + accuracy); `savedPlace` is the place resolved
  // from the profile's stored coordinates, shown on later
  // visits when no fresh capture happened.
  const [freshFix, setFreshFix] = useState<{
    place: string | null;
    accuracyM: number;
  } | null>(null);
  const [savedPlace, setSavedPlace] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    if (profile?.latitude != null && profile?.longitude != null) {
      resolvePlaceName(profile.latitude, profile.longitude).then((name) => {
        if (!cancelled) setSavedPlace(name);
      });
    }
    return () => {
      cancelled = true;
    };
  }, [profile?.latitude, profile?.longitude]);
  async function onLocationToggle(next: boolean) {
    if (locBusy) return;
    if (!next) {
      setLocError(null);
      setFreshFix(null);
      await setLocation("declined");
      return;
    }
    setLocBusy(true);
    setLocError(null);
    // Always the CURRENT position: the shared helper asks for
    // a fresh high-accuracy fix, never a cached one.
    const pos = await requestCurrentPosition();
    setLocBusy(false);
    if (!pos) {
      setLocError(
        locationBlocker() === "insecure" ? "insecure" : "generic",
      );
      return;
    }
    const { latitude, longitude, accuracy } = pos.coords;
    const place = await resolvePlaceName(latitude, longitude);
    setFreshFix({ place, accuracyM: accuracy });
    await setLocation("granted", { latitude, longitude });
  }
  const detectedPlace = freshFix?.place ?? savedPlace;
  const accuracyLabel =
    freshFix == null
      ? null
      : freshFix.accuracyM < 1000
        ? `${Math.round(freshFix.accuracyM)} m`
        : `${(freshFix.accuracyM / 1000).toFixed(1)} km`;
  const fillPct = (distanceKm / DISTANCE_MAX_KM) * 100;

  return (
    <div className="mx-auto w-full max-w-[560px] px-4">
      <TopBar title={t("settings.title")} />
      <div className="mt-4 flex flex-col gap-6">
        <section
          aria-label={t("settings.privacy")}
          className="flex flex-col gap-2"
        >
          <Overline>{t("settings.privacy")}</Overline>
          <SettingRow
            title={t("settings.useLocation")}
            sub={t("settings.useLocationSub")}
            checked={locationOn}
            onCheckedChange={onLocationToggle}
            disabled={locBusy}
          />
          {locError && (
            <p className="px-1 text-[13px] leading-[18px] text-accent">
              {t(
                locError === "insecure"
                  ? "settings.locationInsecure"
                  : "settings.locationError",
              )}
            </p>
          )}
          {locationOn && detectedPlace && (
            <p className="px-1 text-[13px] leading-[18px] text-ink-secondary">
              {accuracyLabel
                ? t("settings.locationDetectedAccuracy", {
                    place: detectedPlace,
                    accuracy: accuracyLabel,
                  })
                : t("settings.locationDetected", { place: detectedPlace })}
            </p>
          )}
          <SettingRow
            title={t("settings.distance")}
            sub={t("settings.distanceSub")}
          />
          <div className="flex flex-col gap-3 rounded-2xl bg-white px-4 py-4 shadow-small">
            <div className="flex items-center justify-between">
              <p className="text-subheadline font-semibold text-ink">
                {t("settings.maxDistance")}
              </p>
              <p className="text-subheadline font-semibold text-ink">
                {distanceKm} km
              </p>
            </div>
            <div className="flex h-6 items-center">
              <label htmlFor="max-distance" className="sr-only">
                {t("settings.maxDistance")}
              </label>
              <input
                id="max-distance"
                type="range"
                min={0}
                max={DISTANCE_MAX_KM}
                step={1}
                value={distanceKm}
                onChange={(e) => setDistanceKm(Number(e.target.value))}
                className="h-1 w-full cursor-pointer appearance-none rounded-full [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-[#4f6b2e] [&::-moz-range-thumb]:shadow-[0_1px_1.5px_rgba(0,0,0,0.15)] [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-[#4f6b2e] [&::-webkit-slider-thumb]:shadow-[0_1px_1.5px_rgba(0,0,0,0.15)]"
                style={{
                  background: `linear-gradient(to right, #4f6b2e 0%, #4f6b2e ${fillPct}%, #ece6de ${fillPct}%, #ece6de 100%)`,
                }}
              />
            </div>
            <div aria-hidden="true" className="h-px w-full bg-[#ece6de] opacity-60" />
            <div className="flex items-center gap-3">
              <p className="min-w-0 flex-1 text-body text-ink">
                {t("settings.furtherAway")}
              </p>
              <Toggle label={t("settings.furtherAway")} defaultOn />
            </div>
          </div>
        </section>

        <section
          aria-label={t("settings.language")}
          className="flex flex-col gap-2"
        >
          <Overline>{t("settings.language")}</Overline>
          {/* DS SegmentedControl: glass track (Regular fill +
              Clear effects, .glass-segmented), 36 high, radius
              10; selected segment solid white, radius 8, inset
              3, Subheadline Semibold; unselected Subheadline
              Regular secondary. The selected segment carries
              Shadow/Small so it reads on the translucent track
              over the white page (the DS draws no shadow —
              flagged in DECISIONS.md). */}
          <div
            className="glass-segmented flex h-9 items-center rounded-[10px] p-[3px]"
            role="group"
            aria-label={t("settings.language")}
          >
            {LANGUAGES.map(({ value, label }) => {
              const selected = lang === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setLang(value)}
                  className={`flex h-[30px] flex-1 items-center justify-center rounded-lg text-subheadline ${
                    selected
                      ? "bg-white font-semibold text-ink shadow-small"
                      : "text-ink-secondary transition-colors hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </section>

        <section aria-label="Boxie" className="flex flex-col gap-2">
          <Overline>{t("settings.boxie")}</Overline>
          <SettingRow
            title={t("settings.autoReplies")}
            sub={t("settings.autoRepliesSub")}
          />
          <NavRow
            title={t("settings.knows")}
            sub={
              user
                ? t("settings.knowsSubCount", { n: 0 })
                : t("settings.knowsSub")
            }
          />
        </section>

        <section aria-label={t("settings.more")} className="flex flex-col gap-2">
          <Overline>{t("settings.more")}</Overline>
          <NavRow
            title={t("settings.notifications")}
            sub={t("settings.notificationsSub")}
            href="/perfil/notificacoes"
          />
          {user ? (
            <NavRow
              title={t("settings.logout")}
              chevron={false}
              onClick={async () => {
                await signOut();
                // The next login goes home, not back to this
                // tab (Lucas, 2026-12-11).
                markJustLoggedOut();
                router.push("/");
              }}
            />
          ) : (
            <NavRow
              title={t("auth.login")}
              chevron={false}
              href="/login"
            />
          )}
        </section>
      </div>
    </div>
  );
}
