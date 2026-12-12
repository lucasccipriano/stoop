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
 * Bottom nav from the Figma UI file (1a/1b/1d): 81px tall (48px icons +
 * 16px padding top/bottom + 1px top border), white, 1px top border
 * #ECE6DE, padding 16, icon-only tabs. Active tab = ink #2A211B icon +
 * 4px terracotta dot underneath; inactive tabs = tertiary #8E8074.
 * Sell is a 44px ink circle with a white plus.
 * Desktop decision (Figma is silent): the bar stays fixed at the bottom,
 * centred in a max-width container — no desktop header was drawn.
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

  return (
    <nav
      aria-label={t("nav.main")}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line-subtle bg-white"
    >
      <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-4 sm:max-w-2xl">
        <Link
          href="/"
          aria-label={t("nav.home")}
          aria-current={pathname === "/" ? "page" : undefined}
          className="relative flex h-12 w-12 items-center justify-center"
        >
          <HomeIcon
            filled={isHome}
            className={`h-6 w-6 transition-colors ${isHome ? "text-ink" : "text-ink-tertiary hover:text-ink"}`}
          />
          {isHome && (
            <span className="absolute -bottom-1 h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
          )}
        </Link>

        <Link
          href={gated("/favoritos")}
          aria-label={t("nav.picks")}
          aria-current={pathname.startsWith("/favoritos") ? "page" : undefined}
          className="relative flex h-12 w-12 items-center justify-center"
        >
          <BookmarkIcon
            filled={isPicks}
            className={`h-6 w-6 transition-colors ${isPicks ? "text-ink" : "text-ink-tertiary hover:text-ink"}`}
          />
          {isPicks && (
            <span className="absolute -bottom-1 h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
          )}
        </Link>

        <Link
          href="/publicar"
          aria-label={t("nav.sell")}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-white shadow-sm hover:bg-ink/90"
        >
          <PlusIcon className="h-5 w-5" />
        </Link>

        <Link
          href={gated("/mensagens")}
          aria-label={t("nav.chats")}
          aria-current={pathname.startsWith("/mensagens") ? "page" : undefined}
          className="relative flex h-12 w-12 items-center justify-center"
        >
          <ChatIcon
            filled={isChats}
            className={`h-6 w-6 transition-colors ${isChats ? "text-ink" : "text-ink-tertiary hover:text-ink"}`}
          />
          {unread > 0 && (
            <span
              aria-hidden="true"
              className="absolute right-[3px] top-[3px] flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-semibold leading-none text-white"
            >
              {unread > 99 ? "99+" : unread}
            </span>
          )}
          {isChats && (
            <span className="absolute -bottom-1 h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
          )}
        </Link>

        <Link
          href={gated("/perfil")}
          aria-label={t("nav.you")}
          aria-current={pathname.startsWith("/perfil") ? "page" : undefined}
          className="relative flex h-12 w-12 items-center justify-center"
        >
          <UserIcon
            filled={isYou}
            className={`h-6 w-6 transition-colors ${isYou ? "text-ink" : "text-ink-tertiary hover:text-ink"}`}
          />
          {isYou && (
            <span className="absolute -bottom-1 h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
          )}
        </Link>
      </div>
    </nav>
  );
}
