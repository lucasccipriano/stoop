"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";
import { useRequireAuth } from "@/lib/use-require-auth";
import {
  isPickNotice,
  listConversations,
  type ConversationPreview,
} from "@/lib/messages-db";

/**
 * Chat list (1d, node 41:4200): header "Chat", filter chips Todos
 * (selected) / Não lidas / Favoritas.
 *
 * Real conversations now (Lucas, 2026-12-11 — supabase/messages.sql):
 * one DS ListCell per conversation the user is in (buyer or
 * seller), led by the listing photo (Lucas's veto, 2026-12-12;
 * the other party's initial is only the no-photo fallback),
 * the listing title + last message as the subtitle, time, and
 * an unread badge. The João demo
 * thread is no longer listed here — it stays reachable from the
 * TONSTAD detail page (/mensagens/joao), where the pickup
 * simulation lives. "Todos" and "Não lidas" filter the list;
 * "Favoritas" has no data yet (no conversation can be favourited),
 * so it shows its own empty state.
 * Note: 1d is in Portuguese while 2d–5e are in English — the mixed
 * language is kept as drawn (see DECISIONS.md).
 */

type Filter = "all" | "unread" | "favorites";

function timeLabel(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const today = new Date();
  const sameDay =
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate();
  if (sameDay) {
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return d.toLocaleDateString([], { day: "2-digit", month: "2-digit" });
}

export default function MensagensPage() {
  const { t } = useLanguage();
  const { loading, user } = useRequireAuth();
  const userId = user?.id ?? null;
  const [conversations, setConversations] = useState<ConversationPreview[]>(
    [],
  );
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");

  // Real inbox: reload when the tab comes back, so a reply that
  // arrived while the user was away shows up.
  useEffect(() => {
    if (!userId) return;
    const uid = userId;
    let cancelled = false;
    function load() {
      listConversations(uid).then((rows) => {
        if (cancelled) return;
        setConversations(rows);
        setLoaded(true);
      });
    }
    load();
    function onVisible() {
      if (document.visibilityState === "visible") load();
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [userId]);

  if (loading || !user) return null;

  const visible =
    filter === "unread"
      ? conversations.filter((c) => c.unreadCount > 0)
      : filter === "favorites"
        ? []
        : conversations;

  // DS Chip: 36 pill; selected = tinted glass + tint label
  // (Lucas's readability fix), unselected = fill.
  const chip = (active: boolean) =>
    active
      ? "glass-tinted glass-chip inline-block h-9 rounded-full px-4 text-subheadline font-semibold leading-9 text-accent"
      : "inline-block h-9 rounded-full bg-fill px-4 text-subheadline leading-9 text-ink transition-colors hover:bg-line";

  return (
    <div className="mx-auto w-full max-w-[560px] px-4">
      <header className="pb-4 pt-6">
        <h1 className="text-large-title font-bold text-ink">
          {t("chat.title")}
        </h1>
      </header>

      <div className="flex gap-2" role="tablist" aria-label={t("chat.filters")}>
        <button
          type="button"
          role="tab"
          aria-selected={filter === "all"}
          className={chip(filter === "all")}
          onClick={() => setFilter("all")}
        >
          {t("chat.all")}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === "unread"}
          className={chip(filter === "unread")}
          onClick={() => setFilter("unread")}
        >
          {t("chat.unread")}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === "favorites"}
          className={chip(filter === "favorites")}
          onClick={() => setFilter("favorites")}
        >
          {t("chat.favorites")}
        </button>
      </div>

      {loaded && visible.length === 0 ? (
        filter === "all" ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center">
            <p className="text-headline font-semibold text-ink">
              {t("chat.empty")}
            </p>
            <p className="text-subheadline text-ink-secondary">
              {t("chat.emptyHint")}
            </p>
          </div>
        ) : (
          <p className="py-16 text-center text-subheadline text-ink-secondary">
            {filter === "unread" ? t("chat.noUnread") : t("chat.noFavorites")}
          </p>
        )
      ) : (
        <ul className="mt-6">
          {visible.map(
            ({ conversation, otherName, lastMessage, lastAt, unreadCount }) => (
              <li key={conversation.id}>
                {/* DS ListCell (solid white, never glass):
                    title Body, subtitle Subheadline tertiary,
                    time Subheadline tertiary at the right with
                    the 20px tint unread badge under it; 64px
                    row. Leading visual is the LISTING PHOTO
                    (48, radius 12) — the screens batch first
                    swapped it for the DS initial avatar and
                    Lucas vetoed that (2026-12-12): the photo
                    is what distinguishes conversations at a
                    glance. The initial avatar stays as the
                    fallback when a conversation has no photo.
                    The listing title folds into the subtitle. */}
                <Link
                  href={`/mensagens/${conversation.id}`}
                  className="-mx-2 flex min-h-16 items-center gap-3 rounded-2xl bg-white px-2 py-2 hover:bg-surface"
                >
                  {conversation.listing_image ? (
                    <Image
                      src={conversation.listing_image}
                      alt=""
                      width={96}
                      height={96}
                      className="h-12 w-12 shrink-0 rounded-[12px] object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[20px] bg-accent-100 text-body font-semibold text-ink"
                    >
                      {(otherName || "?").slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body text-ink">
                      {otherName || "—"}
                    </span>
                    <span className="block truncate text-subheadline text-ink-tertiary">
                      {conversation.listing_title}
                      {lastMessage != null && (
                        <>
                          {" · "}
                          {isPickNotice(lastMessage)
                            ? conversation.buyer_id === userId
                              ? t("chat.pickSent", {
                                  seller:
                                    conversation.seller_name.split(" ")[0],
                                })
                              : t("chat.pickChosen", {
                                  buyer:
                                    conversation.buyer_name.split(" ")[0],
                                })
                            : lastMessage}
                        </>
                      )}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end justify-center gap-0.5">
                    <span className="text-subheadline text-ink-tertiary">
                      {timeLabel(lastAt)}
                    </span>
                    {unreadCount > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-semibold leading-none text-white">
                        {unreadCount}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}
