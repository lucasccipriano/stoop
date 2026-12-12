"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { markJustLoggedOut } from "@/lib/auth-flow";
import { useFirstName } from "@/lib/use-first-name";
import { useRequireAuth } from "@/lib/use-require-auth";
import { useFavorites } from "@/context/FavoritesContext";
import { useLanguage } from "@/context/LanguageContext";
import { BoxieMark } from "@/components/icons";
import { useMyListings } from "@/lib/user-listings";
import { countUnreadMessages } from "@/lib/messages-db";
import {
  ChevronRightIcon,
  NavRow,
  Overline,
  VerifiedBadgeIcon,
} from "./_components";

/**
 * 1e · You (111:10842, Figma UI file, page "1. Menu"): the screen a
 * logged-in user sees tapping the home avatar. Header "Hi, {name}" +
 * chip "Rehomed: 12", plain profile row (photo avatar, name + ink
 * verified seal, rating line), white bordered "Boxie's plan for today"
 * card with the 32px Boxie mark and 4 chips in 2 rows, "Your account"
 * with 5 nav rows plus a "Terminar sessão" row (Lucas, 2026-12-10;
 * same behaviour as the Settings logout, not drawn in Figma 1e),
 * all 52px. Page margin is 16px (not the 20px of flow L) and the
 * bottom nav stays visible with You active.
 *
 * This supersedes L1 (72:2015) for this route: same sections, different
 * drawing — L1 has a surface profile card, a "Verified" pill, a peach
 * centred plan card with 5 chips, and 44px title-only rows. L1 stays
 * the reference for the flow-L screens (L2–L8), which are unchanged.
 *
 * Real data: name/handle come from the account. The page is
 * accounts-only (guests go to login), so the Figma demo no longer
 * renders here. No avatar photo exists for a real account yet, so logged-in
 * users keep the initial circle; the Figma photo is the demo persona
 * only. Logged in, the "Rehomed" chip counts the seller's collected
 * listings, the plan card shows real chips from their own data
 * (active listings, saved finds, rehomed) — or "Boxie ainda não tem
 * planos para hoje" when they have no plan information at all — and
 * the "1 offer" / "2 new" badges are hidden: offers and notifications
 * have no real source yet. Rating, on-time, reviews, offers and the
 * plan suggestions stay Figma demo content for the logged-out
 * persona only.
 */
export default function PerfilPage() {
  const { t, lang } = useLanguage();
  // Accounts only (Lucas, 2026-12-10): a guest tapping You in the
  // menu goes to login (BottomNav gates the link too) and comes back
  // here after signing in — the Figma demo no longer renders here.
  const { loading, user } = useRequireAuth();
  const { profile, signOut } = useAuth();
  const router = useRouter();
  const myListings = useMyListings();
  const { favorites } = useFavorites();
  // Unread messages act as the plan card's notification (Lucas,
  // 2026-12-11): the count loads when the profile opens, with
  // the inbox's own unread semantics.
  const [unread, setUnread] = useState(0);
  const userId = user?.id ?? null;
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void countUnreadMessages(userId).then((n) => {
      if (!cancelled) setUnread(n);
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);
  const collected = myListings.filter(
    (l) => l.status === "Collected",
  ).length;
  const activeCount = myListings.filter(
    (l) =>
      l.status === "Available" ||
      l.status === "Reserved" ||
      l.status === "Available again",
  ).length;
  // The plan card only has something to show when the profile has
  // plan information: own active listings, saved finds, rehomed
  // items — or unread messages, which are the card's notification
  // (Lucas, 2026-12-10; unread added 2026-12-11). Otherwise it
  // says so in plain text instead of showing chips — the old
  // "Sell your first item" chip covered exactly that empty case,
  // so it is gone.
  const hasPlan =
    activeCount > 0 || favorites.length > 0 || collected > 0 || unread > 0;
  // With a real account, the profile shows the account's own name
  // instead of the demo persona (Marta). Logged out, the demo stays
  // as drawn in Figma; logged in without a name on file, the row
  // shows the account's username, or the email handle, as the
  // identifier — never "Marta" for a logged-in user.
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
  // Heading (Lucas, 2026-12-10): the logged-in user's first name —
  // and never "Marta" for a logged-in user: an account without a
  // name on file (e.g. created manually in Supabase Auth) gets the
  // greeting without a name. Guests keep the Figma "Hi, Marta".
  const { firstName, loggedIn } = useFirstName();
  const handle =
    profile?.username ??
    (typeof user?.user_metadata?.username === "string"
      ? user.user_metadata.username
      : null);
  const heading = !loggedIn
    ? t("perfil.hi")
    : firstName
      ? lang === "pt"
        ? `Olá, ${firstName}`
        : `Hi, ${firstName}`
      : lang === "pt"
        ? "Olá"
        : "Hi";
  if (loading || !user) return null;
  return (
    <div className="mx-auto w-full max-w-[560px] px-4">
      <div className="flex flex-col gap-4 pt-6">
        <header className="flex items-center justify-between">
          <h1 className="text-[28px] font-medium leading-8 tracking-[-0.7px] text-ink">
            {heading}
          </h1>
          <span className="flex h-9 items-center justify-center rounded-full bg-surface px-3 text-[13px] leading-[18px] text-ink">
            {user
              ? t("perfil.rehomedCount", { n: collected })
              : t("perfil.rehomed")}
          </span>
        </header>

        <Link
          href="/perfil/publico"
          className="flex h-[88px] items-center gap-4"
          aria-label={t("perfil.ariaCard", { name: displayName })}
        >
          {user ? (
            <span
              aria-hidden="true"
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-tile-blush text-[25.2px] font-medium leading-[33.6px] text-ink"
            >
              {displayName.trim().charAt(0).toUpperCase()}
            </span>
          ) : (
            <Image
              src="/listings/marta-avatar.jpg"
              alt=""
              width={112}
              height={112}
              className="h-14 w-14 shrink-0 rounded-full object-cover"
            />
          )}
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="flex items-center gap-2">
              <span className="text-xl font-medium leading-[26px] tracking-[-0.4px] text-ink">
                {displayName}
              </span>
              <VerifiedBadgeIcon className="h-4 w-4 shrink-0" />
            </span>
            <span className="text-[13px] leading-[18px] text-ink-secondary">
              {user && handle ? `@${handle}` : t("perfil.ratingLine")}
            </span>
          </span>
          <ChevronRightIcon className="h-5 w-5 shrink-0 text-ink" />
        </Link>

        <section
          aria-label={t("perfil.plan")}
          className="flex flex-col gap-6 rounded-[28px] border border-line bg-white p-6"
        >
          <div className="flex items-start gap-4">
            <BoxieMark size={32} />
            <h2 className="w-[113px] text-xl font-medium leading-[26px] tracking-[-0.4px] text-ink">
              {t("perfil.plan")}
            </h2>
          </div>
          {user ? (
            hasPlan ? (
              <ul className="flex flex-wrap gap-2">
                {unread > 0 && (
                  <li>
                    <Link
                      href="/mensagens"
                      className="flex h-[34px] items-center justify-center rounded-full bg-tile-peach px-3 text-[13px] font-medium leading-[18px] text-ink hover:shadow-[0_8px_20px_rgba(42,33,27,0.12)]"
                    >
                      {t("perfil.planUnread", { n: unread })}
                    </Link>
                  </li>
                )}
                {activeCount > 0 && (
                  <li>
                    <Link
                      href="/perfil/anuncios"
                      className="flex h-[34px] items-center justify-center rounded-full bg-tile-mint px-3 text-[13px] font-medium leading-[18px] text-ink hover:shadow-[0_8px_20px_rgba(42,33,27,0.12)]"
                    >
                      {t("perfil.planActive", { n: activeCount })}
                    </Link>
                  </li>
                )}
                {favorites.length > 0 && (
                  <li>
                    <Link
                      href="/favoritos"
                      className="flex h-[34px] items-center justify-center rounded-full bg-tile-lime px-3 text-[13px] font-medium leading-[18px] text-ink hover:shadow-[0_8px_20px_rgba(42,33,27,0.12)]"
                    >
                      {t("perfil.planSaved", { n: favorites.length })}
                    </Link>
                  </li>
                )}
                {collected > 0 && (
                  <li>
                    <Link
                      href="/perfil/historico"
                      className="flex h-[34px] items-center justify-center rounded-full bg-[#f1e3b6] px-3 text-[13px] font-medium leading-[18px] text-ink hover:shadow-[0_8px_20px_rgba(42,33,27,0.12)]"
                    >
                      {t("perfil.rehomedCount", { n: collected })}
                    </Link>
                  </li>
                )}
              </ul>
            ) : (
              <p className="text-[14px] leading-5 text-ink-secondary">
                {t("perfil.planEmpty")}
              </p>
            )
          ) : (
            <ul className="flex flex-wrap gap-2">
              <li className="flex h-[34px] items-center justify-center rounded-full bg-tile-mint px-3 text-[13px] font-medium leading-[18px] text-ink">
                {t("perfil.planBed")}
              </li>
              <li className="flex h-[34px] items-center justify-center rounded-full bg-tile-lime px-3 text-[13px] font-medium leading-[18px] text-ink">
                {t("perfil.planOffers")}
              </li>
              <li className="flex h-[34px] items-center justify-center rounded-full bg-[#d9d2ee] px-3 text-[13px] font-medium leading-[18px] text-ink">
                {t("perfil.planLamp")}
              </li>
              <li className="flex h-[34px] items-center justify-center rounded-full bg-[#f1e3b6] px-3 text-[13px] font-medium leading-[18px] text-ink">
                {t("perfil.planMessage")}
              </li>
            </ul>
          )}
        </section>

        <section aria-label={t("perfil.account")} className="flex flex-col gap-2">
          <Overline>{t("perfil.account")}</Overline>
          <ul className="flex flex-col gap-2">
            <li>
              <NavRow
                title={t("perfil.listings")}
                badge={user ? undefined : t("perfil.offerBadge")}
                href="/perfil/anuncios"
                tall
              />
            </li>
            <li>
              <NavRow title={t("perfil.history")} href="/perfil/historico" tall />
            </li>
            <li>
              <NavRow
                title={t("perfil.notifications")}
                badge={user ? undefined : t("perfil.notifBadge")}
                href="/perfil/notificacoes"
                tall
              />
            </li>
            <li>
              <NavRow title={t("perfil.settings")} href="/perfil/configuracoes" tall />
            </li>
            <li>
              <NavRow title={t("perfil.help")} href="/perfil/denunciar" tall />
            </li>
            <li>
              <NavRow
                title={t("settings.logout")}
                chevron={false}
                tall
                onClick={async () => {
                  await signOut();
                  // The next login goes home, not back to this
                  // tab (Lucas, 2026-12-11).
                  markJustLoggedOut();
                  router.push("/");
                }}
              />
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
