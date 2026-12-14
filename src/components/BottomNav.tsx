"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { useUnreadCount } from "@/lib/use-unread-count";
import {
  BookmarkIcon,
  ChatIcon,
  HomeIcon,
  PlusIcon,
  UserIcon,
} from "@/components/icons";

/**
 * TabBar from DS 3.0 Liquid Glass (iOS 26): a floating capsule
 * (358×64 on the 390 canvas, radius 32) inset 16 on the sides
 * and above the bottom edge, Glass/Regular fill + edge stroke,
 * content scrolling underneath. Five labelled tabs distributed
 * equally (the Figma file never reflowed the classic tab
 * x-positions after the shrink — equal flex is the natural
 * reading, see ds3-glass-mapping.md §8). Selected tab = SOLID
 * terracotta/050 pill (no glass on glass); unselected tertiary.
 * The unread badge follows the DS badge colour (tint).
 * Desktop decision (DS is mobile-only): the capsule stays
 * fixed at the bottom, centred in the app column.
 */
export default function BottomNav() {
  const { t } = useLanguage();
  const { loading: authLoading, user } = useAuth();
  const pathname = usePathname();
  // Unread badge on the chat icon (Lucas, 2026-12-11): the
  // total unread count, in the inbox badge's own style.
  const unread = useUnreadCount(user?.id ?? null);
  // Saved, Messages and You are for accounts only (Lucas, 2026-12-10):
  // a guest tapping them goes straight to login, coming back here
  // after signing in. Home and Sell keep their destinations.
  const gated = (href: string) =>
    !authLoading && !user
      ? `/login?returnTo=${encodeURIComponent(href)}`
      : href;
  const isHome = pathname === "/" || pathname === "/explorar";
  const isPicks = pathname.startsWith("/favoritos");
  const isChats = pathname.startsWith("/mensagens");
  const isYou = pathname.startsWith("/perfil");

  // Figma Detail (2b/3b) has footer actions instead of a bottom nav,
  // Boxie (1c/2c) has a floating composer and no bottom nav, and no
  // "Typing to sell" screen (2a–6a, 7a, review, preview) draws one.
  // The /publicar hide lives here by pathname — it used to be a
  // querySelector on the nav's aria-label in publicar/page.tsx, but
  // that label is translated now, so the selector broke in PT and
  // the menu reappeared during the chat (2026-12-09).
  if (
    pathname.startsWith("/anuncio") ||
    pathname.startsWith("/boxie") ||
    pathname.startsWith("/publicar") ||
    pathname.startsWith("/doar") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/criar-conta") ||
    pathname.startsWith("/localizacao") ||
    pathname.startsWith("/auth")
  ) {
    return null;
  }

  // Flow L sub-screens (L2–L5, L7, L8) have a top bar — and L2/L8 a
  // footer — and no bottom nav. L1 (You) and L6 (sheet over the chat)
  // keep it, as drawn.
  if (
    pathname.startsWith("/perfil/") &&
    pathname !== "/perfil/denunciar"
  ) {
    return null;
  }

  const tabClass = (active: boolean) =>
    `flex h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-full transition-colors ${
      active
        ? "bg-accent-soft text-accent"
        : "text-ink-tertiary hover:text-ink"
    }`;
  const tabLabel = (active: boolean) =>
    `text-caption-2 ${active ? "font-semibold" : ""}`;
  // Sell only (Lucas, 2026-12-14): the centre label is the
  // longest and wrapped left-aligned in PT ("Vender um
  // artigo"); its span spans the tab and centres, so the
  // wrap centres under the plus icon. Other tabs keep the
  // original fit-content label.
  const sellLabel = "w-full text-center text-caption-2 leading-tight";

  return (
    <nav
      aria-label={t("nav.main")}
      className="fixed inset-x-0 bottom-4 z-40 px-4"
    >
      <div className="glass-regular mx-auto flex h-16 w-full max-w-[560px] items-center gap-1 rounded-[32px] border border-glass-edge px-1.5">
        <Link
          href="/"
          aria-label={t("nav.home")}
          aria-current={pathname === "/" ? "page" : undefined}
          className={tabClass(isHome)}
        >
          <HomeIcon filled={isHome} className="h-6 w-6" />
          <span className={tabLabel(isHome)}>{t("nav.home")}</span>
        </Link>

        <Link
          href={gated("/favoritos")}
          aria-label={t("nav.picks")}
          aria-current={pathname.startsWith("/favoritos") ? "page" : undefined}
          className={tabClass(isPicks)}
        >
          <BookmarkIcon filled={isPicks} className="h-6 w-6" />
          <span className={tabLabel(isPicks)}>{t("nav.picks")}</span>
        </Link>

        <Link
          href="/publicar"
          aria-label={t("nav.sell")}
          className={tabClass(false)}
        >
          <PlusIcon className="h-6 w-6" />
          <span className={sellLabel}>{t("nav.sell")}</span>
        </Link>

        <Link
          href={gated("/mensagens")}
          aria-label={t("nav.chats")}
          aria-current={pathname.startsWith("/mensagens") ? "page" : undefined}
          className={tabClass(isChats)}
        >
          <span className="relative">
            <ChatIcon filled={isChats} className="h-6 w-6" />
            {unread > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-2.5 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-semibold leading-none text-white"
              >
                {unread > 99 ? "99+" : unread}
              </span>
            )}
          </span>
          <span className={tabLabel(isChats)}>{t("nav.chats")}</span>
        </Link>

        <Link
          href={gated("/perfil")}
          aria-label={t("nav.you")}
          aria-current={pathname.startsWith("/perfil") ? "page" : undefined}
          className={tabClass(isYou)}
        >
          <UserIcon filled={isYou} className="h-6 w-6" />
          <span className={tabLabel(isYou)}>{t("nav.you")}</span>
        </Link>
      </div>
    </nav>
  );
}
