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
        <h1 className="text-4xl font-semibold leading-[0.9] tracking-[-0.9px] text-ink">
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
              ? "h-8 rounded-full bg-ink px-3 text-[13px] font-medium text-white hover:bg-ink/90"
              : "h-8 rounded-full border border-line bg-transparent px-3 text-[13px] text-ink hover:border-ink hover:bg-surface"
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
              ? "h-8 rounded-full bg-ink px-3 text-[13px] font-medium text-white hover:bg-ink/90"
              : "h-8 rounded-full border border-line bg-transparent px-3 text-[13px] text-ink hover:border-ink hover:bg-surface"
          }
        >
          {t("picks.alerts")}
        </button>
      </div>

      {tab === "alerts" ? (
        <div className="mt-6 rounded-3xl border border-line bg-white p-8 text-center">
          <p className="text-lg font-semibold">{t("picks.noAlerts")}</p>
          <p className="mt-2 text-sm text-ink-secondary">
            {t("picks.alertsBody")}
          </p>
          <Link
            href="/boxie"
            className="mt-4 inline-block rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-ink/90"
          >
            {t("picks.askBoxie")}
          </Link>
        </div>
      ) : saved.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-line bg-white p-8 text-center">
          <p className="text-lg font-semibold">{t("picks.noPicks")}</p>
          <p className="mt-2 text-sm text-ink-secondary">
            {t("picks.noPicksBody")}
          </p>
          <Link
            href="/explorar"
            className="mt-4 inline-block rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-ink/90"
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
