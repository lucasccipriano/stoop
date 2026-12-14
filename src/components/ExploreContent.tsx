"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { EXPLORE_CHIPS } from "@/data/listings";
import { useAllListings } from "@/lib/user-listings";
import ListingCard from "@/components/ListingCard";
import { categoryLabel } from "@/lib/i18n";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { haversineKm } from "@/lib/nearby-users";
import { SparklesIcon } from "@/components/icons";

/** The "Table" chip is Figma's label for the "Tables" category. */
function chipCategory(chip: string): string {
  return chip === "Table" ? "Tables" : chip;
}

/**
 * See all content (3a): search field 358×54, bg #F6F3EF, sparkles icon
 * in terracotta, placeholder "A desk that fits 100 cm…"; filter chips
 * 32px high, outline style. Figma shows no chip selected (the component
 * doc says the active filter is an ink chip) — here the active chip IS
 * ink-filled, as the component doc specifies; "All" is active by default.
 * The "Table" chip maps to the "Tables" category. Figma repeats the same
 * 2 items 3×; the build shows the real 12 listings instead.
 */
export default function ExploreContent({ rangeKm }: { rangeKm: number }) {
  const { t, lang } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const categoria = searchParams.get("categoria") ?? "All";
  const [value, setValue] = useState(q);
  const userListings = useAllListings();
  const { profile } = useAuth();

  // Only the chips for furniture that is actually listed
  // (Lucas, 2026-12-11): a chip whose category has no listing
  // is hidden, so the row never offers a dead filter. "All"
  // always shows. (Chairs and Lighting have no Figma chip, so
  // they only appear under "All".)
  const visibleChips = useMemo(() => {
    const listed = (chip: string) =>
      userListings.some((l) => l.category === chipCategory(chip));
    return [
      "All",
      ...EXPLORE_CHIPS.filter((c) => c !== "All" && listed(c)),
    ];
  }, [userListings]);

  const results = useMemo(() => {
    const all = userListings;
    const query = q.trim().toLowerCase();
    const userLat = profile?.latitude ?? null;
    const userLng = profile?.longitude ?? null;
    return all.filter((l) => {
      const matchesQuery =
        !query ||
        l.title.toLowerCase().includes(query) ||
        l.description.toLowerCase().includes(query) ||
        l.category.toLowerCase().includes(query);
      const matchesChip =
        !categoria || categoria === "All" || l.category === chipCategory(categoria);
      // Range (Lucas, 2026-12-11): a listing with coordinates
      // further than rangeKm is hidden; a listing (or a user)
      // without coordinates has an unknown distance, so it
      // stays — it cannot be proven out of range.
      const matchesRange =
        userLat == null ||
        userLng == null ||
        l.latitude == null ||
        l.longitude == null ||
        haversineKm(userLat, userLng, l.latitude, l.longitude) <= rangeKm;
      return matchesQuery && matchesChip && matchesRange;
    });
  }, [
    q,
    categoria,
    userListings,
    rangeKm,
    profile?.latitude,
    profile?.longitude,
  ]);

  function chipHref(chip: string): string {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (chip !== "All") params.set("categoria", chip);
    const query = params.toString();
    return query ? `/explorar?${query}` : "/explorar";
  }

  return (
    <div className="pb-4 pt-4">
      {/* Search field */}
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          const params = new URLSearchParams();
          const query = value.trim();
          if (query) params.set("q", query);
          if (categoria !== "All") params.set("categoria", categoria);
          const qs = params.toString();
          router.push(qs ? `/explorar?${qs}` : "/explorar");
        }}
      >
        {/* The active border belongs on the pill itself
            (focus-within), not on the input inside it (Lucas,
            2026-12-11) — same fix as the composers: the global
            :focus-visible outline is killed for this input in
            globals.css. */}
        <div className="explore-search glass-regular flex h-11 items-center gap-2 rounded-full border border-transparent px-3 focus-within:border-accent">
          <SparklesIcon className="h-[18px] w-[18px] shrink-0 text-accent" />
          <label htmlFor="explorar-pesquisa" className="sr-only">
            {t("explore.searchLabel")}
          </label>
          <input
            id="explorar-pesquisa"
            type="search"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={t("explore.searchPlaceholder")}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-body text-ink placeholder:text-ink-tertiary focus:outline-none"
          />
        </div>
      </form>

      {/* Filters — scrollable row (Lucas, 2026-12-11): Figma
          draws the chips cut off at the right edge, but the row
          must scroll so every listed category is reachable. */}
      <ul
        aria-label={t("explore.filterLabel")}
        className="mt-4 flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {visibleChips.map((chip) => {
          const active = categoria === chip;
          return (
            <li key={chip} className="shrink-0">
              <Link
                href={chipHref(chip)}
                aria-current={active ? "true" : undefined}
                className={
                  active
                    ? "glass-tinted glass-chip inline-block h-9 rounded-full px-4 text-subheadline font-semibold leading-9 text-accent"
                    : "inline-block h-9 rounded-full bg-fill px-4 text-subheadline leading-9 text-ink transition-colors hover:bg-line"
                }
              >
                {chip === "All"
                  ? t("explore.catAll")
                  : categoryLabel(chip, lang)}
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Results — no count line in Figma; the count is kept
          screen-reader-only so filter changes are still announced */}
      <p className="sr-only" aria-live="polite">
        {results.length === 0
          ? t("explore.noResults")
          : results.length === 1
            ? t("explore.resultsOne")
            : t("explore.resultsOther", { count: results.length })}
      </p>
      {results.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-line bg-white p-8 text-center">
          <p className="text-title-3 font-semibold text-ink">{t("explore.nothingFound")}</p>
          <p className="mt-2 text-subheadline text-ink-secondary">
            {t("explore.tryAnother")}
          </p>
          <Link
            href="/explorar"
            className="bg-ink transition-colors hover:bg-ink/90 mt-4 inline-flex h-[50px] items-center justify-center rounded-full px-5 text-body font-semibold text-white"
          >
            {t("explore.seeAllFinds")}
          </Link>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 lg:grid-cols-4">
          {results.map((listing, i) => (
            <li key={listing.id}>
              <ListingCard listing={listing} priority={i === 0} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
