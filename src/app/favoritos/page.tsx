"use client";

import { useState } from "react";
import Link from "next/link";
import { useAllListings } from "@/lib/user-listings";
import { useFavorites } from "@/context/FavoritesContext";
import { useLanguage } from "@/context/LanguageContext";
import { useRequireAuth } from "@/lib/use-require-auth";
import ItemRow from "@/components/ItemRow";

/**
 * Picks (1b, node 24:5333): heading "Your picks", filter chips Items
 * (selected, ink) / Alerts (outline), item rows 358×96.
 * Figma shows no distance on this screen — rows are title + "€price ·
 * status" only. Alerts view: Figma defines the chip but no alert rows,
 * so it shows an empty state (see DECISIONS.md).
 */
export default function PicksPage() {
  const { t } = useLanguage();
  const { loading, user } = useRequireAuth();
  const { favorites } = useFavorites();
  const userListings = useAllListings();
  const [tab, setTab] = useState<"items" | "alerts">("items");

  if (loading || !user) return null;

  const saved = userListings.filter((l) => favorites.includes(l.id));

  return (
    <div className="mx-auto w-full max-w-[560px] px-4">
      <header className="pb-4 pt-6">
        <h1 className="text-large-title font-bold text-ink">
          {t("picks.title")}
        </h1>
      </header>

      <div className="flex gap-2" role="tablist" aria-label={t("picks.filters")}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "items"}
          onClick={() => setTab("items")}
          className={
            tab === "items"
              ? "glass-tinted glass-chip h-9 rounded-full px-4 text-subheadline font-semibold text-accent"
              : "h-9 rounded-full bg-fill px-4 text-subheadline text-ink transition-colors hover:bg-line"
          }
        >
          {t("picks.items")}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "alerts"}
          onClick={() => setTab("alerts")}
          className={
            tab === "alerts"
              ? "glass-tinted glass-chip h-9 rounded-full px-4 text-subheadline font-semibold text-accent"
              : "h-9 rounded-full bg-fill px-4 text-subheadline text-ink transition-colors hover:bg-line"
          }
        >
          {t("picks.alerts")}
        </button>
      </div>

      {tab === "alerts" ? (
        <div className="mt-6 rounded-3xl border border-line bg-white p-8 text-center">
          <p className="text-title-3 font-semibold text-ink">{t("picks.noAlerts")}</p>
          <p className="mt-2 text-subheadline text-ink-secondary">
            {t("picks.alertsBody")}
          </p>
          <Link
            href="/boxie"
            className="bg-ink transition-colors hover:bg-ink/90 mt-4 inline-flex h-[50px] items-center justify-center rounded-full px-5 text-body font-semibold text-white"
          >
            {t("picks.askBoxie")}
          </Link>
        </div>
      ) : saved.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-line bg-white p-8 text-center">
          <p className="text-title-3 font-semibold text-ink">{t("picks.noPicks")}</p>
          <p className="mt-2 text-subheadline text-ink-secondary">
            {t("picks.noPicksBody")}
          </p>
          <Link
            href="/explorar"
            className="bg-ink transition-colors hover:bg-ink/90 mt-4 inline-flex h-[50px] items-center justify-center rounded-full px-5 text-body font-semibold text-white"
          >
            {t("picks.seeAllFinds")}
          </Link>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-2" aria-live="polite">
          {saved.map((listing) => (
            <ItemRow key={listing.id} listing={listing} />
          ))}
        </ul>
      )}
    </div>
  );
}
