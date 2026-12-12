"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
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
 * one row per conversation the user is in (buyer or seller), with
 * the listing photo, the other party's initial, the listing title,
 * the last message + time, and an unread badge. The João demo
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

  const chip = (active: boolean) =>
    active
      ? "inline-block h-8 rounded-full bg-ink px-3 text-[13px] font-medium leading-8 text-white"
      : "inline-block h-8 rounded-full border border-line px-3 text-[13px] leading-8 text-ink";

  return (
    <div className="mx-auto w-full max-w-[560px] px-4">
      <header className="pb-4 pt-6">
        <h1 className="text-4xl font-semibold leading-[0.9] tracking-[-0.9px] text-ink">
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
            <p className="text-base font-medium leading-[22px] text-ink">
              {t("chat.empty")}
            </p>
            <p className="text-sm leading-5 text-ink-secondary">
              {t("chat.emptyHint")}
            </p>
          </div>
        ) : (
          <p className="py-16 text-center text-sm leading-5 text-ink-secondary">
            {filter === "unread" ? t("chat.noUnread") : t("chat.noFavorites")}
          </p>
        )
      ) : (
        <ul className="mt-6">
          {visible.map(
            ({ conversation, otherName, lastMessage, lastAt, unreadCount }) => (
              <li key={conversation.id}>
                <Link
                  href={`/mensagens/${conversation.id}`}
                  className="flex items-center gap-4 rounded-3xl px-0 py-2 hover:bg-surface"
                >
                  <span className="relative shrink-0" aria-hidden="true">
                    {conversation.listing_image ? (
                      <Image
                        src={conversation.listing_image}
                        alt=""
                        width={144}
                        height={160}
                        className="h-[80px] w-[72px] rounded-2xl bg-tile-blush object-cover"
                      />
                    ) : (
                      <span className="block h-[80px] w-[72px] rounded-2xl bg-tile-blush" />
                    )}
                    <span className="absolute -right-[13px] -top-1 flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-tile-sage text-sm font-semibold text-ink">
                      {(otherName || "?").slice(0, 1).toUpperCase()}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] leading-[18px] text-ink-tertiary">
                      {conversation.listing_title}
                    </span>
                    <span className="mt-0.5 flex items-baseline justify-between gap-2">
                      <span className="truncate text-base font-semibold leading-[22px] text-ink">
                        {otherName || "—"}
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        {unreadCount > 0 && (
                          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-semibold leading-none text-white">
                            {unreadCount}
                          </span>
                        )}
                        <span className="text-[11px] leading-[18px] text-ink-tertiary">
                          {timeLabel(lastAt)}
                        </span>
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-sm leading-5 text-ink-secondary">
                      {lastMessage == null
                        ? ""
                        : isPickNotice(lastMessage)
                          ? conversation.buyer_id === userId
                            ? t("chat.pickSent", {
                                seller:
                                  conversation.seller_name.split(" ")[0],
                              })
                            : t("chat.pickChosen", {
                                buyer: conversation.buyer_name.split(" ")[0],
                              })
                          : lastMessage}
                    </span>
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
