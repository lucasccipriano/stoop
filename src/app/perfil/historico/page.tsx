"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useMyListings } from "@/lib/user-listings";
import {
  FilterChip,
  ItemThumbRow,
  Overline,
  Stat,
  TopBar,
} from "../_components";

type Filter = "All" | "Received" | "Donated" | "Sold";

const FILTER_KEYS: Record<Filter, "historico.all" | "historico.received" | "historico.donated" | "historico.sold"> = {
  All: "historico.all",
  Received: "historico.received",
  Donated: "historico.donated",
  Sold: "historico.sold",
};

const MONTH_KEYS: Record<string, "historico.dec" | "historico.nov"> = {
  "December 2026": "historico.dec",
  "November 2026": "historico.nov",
};

const ROWS: {
  month: string;
  title: string;
  metaKey: "historico.row1" | "historico.row2" | "historico.row3";
  kind: Exclude<Filter, "All">;
  image?: string;
}[] = [
  {
    month: "December 2026",
    title: "TONSTAD - Office desk",
    metaKey: "historico.row2",
    kind: "Received",
    image: "/listings/tonstad-desk.png",
  },
  {
    month: "December 2026",
    title: "Sage sideboard",
    metaKey: "historico.row1",
    kind: "Sold",
    image: "/listings/sage-sideboard.jpg",
  },
  {
    month: "November 2026",
    title: "Cherry wood bed",
    metaKey: "historico.row3",
    kind: "Received",
    image: "/listings/cherry-bed.jpg",
  },
];

const FILTERS: Filter[] = ["All", "Received", "Donated", "Sold"];

/**
 * 3e · Histórico (111:10952): impact stats, filter chips, December and
 * November sections with item rows. The thumbnails are the same Figma
 * assets already in public/listings.
 *
 * 3e vs the L3 build: only 3 rows — the donated "Reading lamp" row is
 * gone (the "Donated" chip stays, it just has no rows in the drawn
 * state); December lists TONSTAD first, then the sideboard; margins
 * are 16px with 24px body gaps; the stats card is radius 20, px 24
 * py 16, with 20px values; the rows are the large variant (p-12,
 * 16px SemiBold title, 14px meta). The chips filter the rows drawn
 * on the screen. The rows are Figma demo events with no transaction
 * source yet.
 *
 * Logged in, the screen shows the account's own data instead: Rehomed
 * counts the seller's collected listings, Saved / Kept from landfill
 * show "—" (no source yet), and the demo rows are replaced by an
 * empty state — there is no transaction record to show.
 */
export default function PerfilHistoricoPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const myListings = useMyListings();
  const collected = myListings.filter(
    (l) => l.status === "Collected",
  ).length;
  const [filter, setFilter] = useState<Filter>("All");
  const visible = ROWS.filter(
    (row) => filter === "All" || row.kind === filter,
  );
  const months = ["December 2026", "November 2026"];

  return (
    <div className="mx-auto w-full max-w-[560px] px-4">
      <TopBar title={t("historico.title")} />
      <div className="mt-4 flex flex-col gap-6">
        <div className="flex items-center justify-between rounded-[20px] bg-surface px-6 py-4">
          <Stat
            label={t("historico.rehomed")}
            value={user ? String(collected) : "12"}
            small
          />
          <Stat
            label={t("historico.saved")}
            value={user ? "—" : "€410"}
            small
          />
          <Stat
            label={t("historico.landfill")}
            value={user ? "—" : "86 kg"}
            small
          />
        </div>

        <div className="flex flex-col gap-4">
          <div
            className="flex items-center gap-1.5"
            role="group"
            aria-label={t("historico.filter")}
          >
            {FILTERS.map((label) => (
              <FilterChip
                key={label}
                label={t(FILTER_KEYS[label])}
                selected={filter === label}
                onSelect={() => setFilter(label)}
              />
            ))}
          </div>

          {user ? (
            <p className="py-8 text-center text-[15px] leading-[22px] text-ink-secondary">
              {t("historico.empty")}
            </p>
          ) : (
            months.map((month) => {
              const rows = visible.filter((row) => row.month === month);
              if (rows.length === 0) return null;
              return (
                <section key={month} aria-label={t(MONTH_KEYS[month])} className="flex flex-col gap-2">
                  <Overline>{t(MONTH_KEYS[month])}</Overline>
                  {rows.map((row) => (
                    <ItemThumbRow
                      key={row.title}
                      image={row.image}
                      imageAlt=""
                      title={row.title}
                      meta={t(row.metaKey)}
                      large
                      boldTitle
                    />
                  ))}
                </section>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
