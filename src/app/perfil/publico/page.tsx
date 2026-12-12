"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { resolvePlaceName } from "@/lib/reverse-geocode";
import { useMyListings } from "@/lib/user-listings";
import { Stat, TopBar, VerifiedBadgeIcon } from "../_components";

const REVIEWS: {
  name: string;
  initial: string;
  tile: string;
  metaKey: "publico.review1meta" | "publico.review2meta" | "publico.review3meta";
  bodyKey: "publico.review1" | "publico.review2" | "publico.review3";
}[] = [
  {
    name: "João Pedro",
    initial: "J",
    tile: "bg-tile-sky",
    metaKey: "publico.review1meta",
    bodyKey: "publico.review1",
  },
  {
    name: "Karla Silva",
    initial: "K",
    tile: "bg-tile-sage",
    metaKey: "publico.review2meta",
    bodyKey: "publico.review2",
  },
  {
    name: "Lucas Ferreira",
    initial: "L",
    tile: "bg-tile-butter",
    metaKey: "publico.review3meta",
    bodyKey: "publico.review3",
  },
];

/**
 * 2e · Perfil público (111:10903): centred header with the 72px photo
 * avatar, name + verified seal, one sky tag, 4 stats, 3 reviews in
 * white with a bottom border only, footer with "Share profile" /
 * "Edit profile". The bottom nav is not drawn on this screen (hidden
 * via BottomNav).
 *
 * 2e vs the L2 build: the avatar is the Marta photo (not the initial),
 * verified is the 16px seal next to the name (not a "Verified" pill —
 * only the "Usually on time" tag stays), reviews are white with a
 * border-bottom instead of surface cards, and the margins are 16px
 * with 24px gaps. The name comes from the account when logged in
 * (demo Marta when logged out), as on 1e; the stats, tag and reviews
 * are Figma demo content with no real source yet. "Edit profile",
 * "Share profile" and "See all 23" have no destination drawn in
 * Figma, so they stay inert for now.
 *
 * Logged in, the screen shows the account's own data instead of the
 * demo: the sub-line is the real place (from the saved coordinates)
 * and the real join year, the "Usually on time" tag is hidden (no
 * on-time history exists yet), Rehomed counts the seller's collected
 * listings, Rating / On time show "—" (no reputation data yet),
 * Reviews is 0 and the reviews section says so instead of showing
 * the demo reviewers.
 */
export default function PerfilPublicoPage() {
  const { t } = useLanguage();
  const { user, profile } = useAuth();
  const myListings = useMyListings();
  const collected = myListings.filter(
    (l) => l.status === "Collected",
  ).length;
  // Real place, same as the home location chip: from the coordinates
  // saved in /localizacao. Until the profile has coordinates, the
  // sub-line keeps Figma's default place.
  const [placeName, setPlaceName] = useState<string | null>(null);
  useEffect(() => {
    if (profile?.latitude == null || profile?.longitude == null) return;
    let cancelled = false;
    resolvePlaceName(profile.latitude, profile.longitude).then((name) => {
      if (!cancelled) setPlaceName(name);
    });
    return () => {
      cancelled = true;
    };
  }, [profile?.latitude, profile?.longitude]);
  const place =
    profile?.latitude != null && profile?.longitude != null
      ? (placeName ?? "Arroios, Lisboa")
      : "Arroios, Lisboa";
  const sinceYear = profile?.created_at
    ? profile.created_at.slice(0, 4)
    : "2025";
  // The public profile shows the account's own name instead of
  // the demo persona (Marta). Logged out, the demo stays as drawn
  // in Figma; logged in without a name on file, it shows the
  // account's username, or the email handle, as the identifier.
  const displayName =
    profile?.full_name ??
    (typeof user?.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null) ??
    profile?.username ??
    (typeof user?.user_metadata?.username === "string"
      ? user.user_metadata.username
      : null) ??
    (user?.email ? user.email.split("@")[0] : null) ??
    "Marta Silva";
  return (
    <div className="mx-auto w-full max-w-[560px] px-4 pb-28">
      <TopBar title={t("publico.title")} />
      <div className="mt-4 flex flex-col gap-6">
        <header className="flex flex-col items-center gap-1.5">
          {user ? (
            <span
              aria-hidden="true"
              className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-tile-blush text-[32.4px] font-medium leading-[43.2px] text-ink"
            >
              {displayName.trim().charAt(0).toUpperCase()}
            </span>
          ) : (
            <Image
              src="/listings/marta-avatar.jpg"
              alt=""
              width={144}
              height={144}
              className="h-[72px] w-[72px] rounded-full object-cover"
            />
          )}
          <h2 className="flex items-center gap-1 text-[28px] font-medium leading-8 tracking-[-0.7px] text-ink">
            {displayName}
            <VerifiedBadgeIcon className="h-4 w-4 shrink-0" />
          </h2>
          <p className="text-[13px] leading-[18px] text-ink-secondary">
            {user
              ? t("publico.sinceUser", { place, year: sinceYear })
              : t("publico.since")}
          </p>
          {!user && (
            <span className="flex h-7 items-center justify-center rounded-full bg-tile-sky px-3 text-[13px] leading-[18px] text-ink">
              {t("publico.onTime")}
            </span>
          )}
        </header>

        <div className="flex items-center justify-between rounded-[20px] bg-surface px-6 py-4">
          <Stat
            label={t("publico.rating")}
            value={user ? "—" : "4.9"}
            small
          />
          <Stat
            label={t("publico.onTimeStat")}
            value={user ? "—" : "98%"}
            small
          />
          <Stat
            label={t("publico.rehomed")}
            value={user ? String(collected) : "12"}
            small
          />
          <Stat
            label={t("publico.reviews")}
            value={user ? "0" : "23"}
            small
          />
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-medium leading-[26px] tracking-[-0.4px] text-ink">
              {t("publico.reviewsTitle")}
            </h2>
            {!user && (
              <span className="text-[13px] leading-[18px] text-ink-secondary">
                {t("publico.seeAll")}
              </span>
            )}
          </div>

          {user ? (
            <p className="text-[15px] leading-[22px] text-ink-secondary">
              {t("publico.noReviews")}
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {REVIEWS.map((review) => (
              <article
                key={review.name}
                className="flex flex-col gap-2 border-b border-line-focus py-4"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${review.tile} text-lg font-medium text-ink`}
                  >
                    {review.initial}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[15px] font-medium leading-5 text-ink">
                      {review.name}
                    </span>
                    <span className="text-[13px] leading-[18px] text-ink-secondary">
                      {t(review.metaKey)}
                    </span>
                  </span>
                </div>
                <p className="text-[15px] font-medium leading-5 text-ink">
                  {t(review.bodyKey)}
                </p>
              </article>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line-focus bg-white shadow-[0_-6px_24px_rgba(42,33,27,0.06)]">
        <div className="mx-auto flex max-w-[560px] gap-2 px-5 pb-7 pt-2">
          <button
            type="button"
            className="flex h-14 shrink-0 items-center justify-center rounded-full border border-line px-6 text-base font-semibold text-ink hover:bg-surface"
          >
            {t("publico.share")}
          </button>
          <Link
            href="/perfil/editar"
            className="flex h-14 flex-1 items-center justify-center rounded-full bg-ink px-6 text-base font-semibold text-white hover:bg-ink/90"
          >
            {t("publico.edit")}
          </Link>
        </div>
      </div>
    </div>
  );
}
