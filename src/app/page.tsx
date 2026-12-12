"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LISTINGS, type Listing } from "@/data/listings";
import { MosaicTile } from "@/components/ListingCard";
import { useAllListings } from "@/lib/user-listings";
import HomeComposer from "@/components/HomeComposer";
import { UserIcon } from "@/components/icons";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useFirstName } from "@/lib/use-first-name";
import { resolvePlaceName } from "@/lib/reverse-geocode";

/**
 * Home (1a, node 9:2822): wordmark row with location, heading
 * "Good finds, near you." (second line terracotta), avatar M, Composer
 * "Ask Boxie anything", and the Finds mosaic. 2a (24:3513) is the same
 * screen scrolled, with a reflowed mosaic (8px margins, recomposed
 * rows) — treated as a Figma inconsistency: the build keeps 1a's 16px
 * margins and tile layout through the whole scroll (see DECISIONS.md).
 */

export default function Home() {
  const { t } = useLanguage();
  const { user, profile } = useAuth();
  const { firstName, loggedIn } = useFirstName();
  // Avatar label (Lucas, 2026-12-10): the logged-in user's name,
  // "Marta" only for guests, no name for a logged-in user without
  // one on file — same rule as the Boxie welcome.
  // Mosaic (Lucas, 2026-12-11): the 12 Figma example listings are
  // gone, so the mosaic is real listings only — in a random order
  // on every visit, up to the 11 slots (3 rows of 3, then 2 tiles
  // + the "See all" promo). A row renders only when it has a tile,
  // so a short catalogue never leaves a blank row; with no listings
  // at all the mosaic shows an empty state instead.
  const all = useAllListings();
  // Random order on every entry to Home (Lucas, 2026-12-11): a
  // fresh seed per mount, and each listing gets a sort key from
  // seed + id. The order is shuffled on every visit but stays
  // put while the page is open — a late Supabase row slots in
  // by its own key instead of reshuffling the tiles the user
  // is already looking at.
  const [shuffleSeed] = useState(() => Math.random().toString(36).slice(2));
  const mosaicListings = useMemo(() => {
    const real = all.filter((l) => !LISTINGS.some((m) => m.id === l.id));
    // Avalanche mixer (murmur-style): every character of
    // seed + id affects the whole key, so the seed actually
    // randomises the order. A plain multiply-add hash did not
    // — with short ids the seed barely moved the order (the
    // first version produced 1 distinct order over 20 seeds).
    const key = (id: string) => {
      const s = `${shuffleSeed}:${id}`;
      let h = 1779033703 ^ s.length;
      for (let i = 0; i < s.length; i++) {
        h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
        h = (h << 13) | (h >>> 19);
      }
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return (h ^= h >>> 16) >>> 0;
    };
    return [...real].sort((a, b) => key(a.id) - key(b.id)).slice(0, 11);
  }, [all, shuffleSeed]);
  const rows: Listing[][] = [[], [], []];
  mosaicListings.slice(0, 9).forEach((listing, i) => {
    rows[Math.floor(i / 3)].push(listing);
  });
  const row4 = mosaicListings.slice(9, 11);
  // Location chip (Lucas, 2026-12-10): it shows the real place
  // from the coordinates saved in /localizacao, resolved to a
  // "Neighbourhood, City" name. Until the profile has coordinates
  // — location not granted yet — it keeps Figma's default.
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
  // Derived during render (no setState in the effect): without
  // coordinates — or while the name is still resolving — the chip
  // keeps Figma's default, so a stale name never shows for a
  // missing or changed position.
  const locationName =
    profile?.latitude != null && profile?.longitude != null
      ? (placeName ?? "Arroios, Lisboa")
      : "Arroios, Lisboa";
  // A1 · Home (sem login): the avatar is an empty circle for guests
  // and goes to Login; logged in, it shows the account's initial
  // and goes to the profile.
  const initial = (
    profile?.full_name ??
    profile?.username ??
    user?.user_metadata?.full_name ??
    user?.user_metadata?.username ??
    user?.email ??
    ""
  )
    .trim()
    .charAt(0)
    .toUpperCase();
  return (
    <div className="mx-auto w-full max-w-[560px] px-4 pb-24">
      {/* Wordmark row (46–84 in Figma; status bar is device chrome) */}
      <div className="flex h-9 items-center justify-between">
        <Link
          href="/"
          aria-label={t("home.ariaHome")}
          className="text-sm font-bold uppercase tracking-[0.22em] text-ink"
        >
          Stoop.
        </Link>
        <Link
          href="/explorar"
          aria-label={t("home.ariaLocation", { name: locationName })}
          className="flex items-center gap-1.5 text-xs leading-4 text-ink-secondary hover:text-ink hover:underline"
        >
          <span className="relative flex h-3 w-3" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full rounded-full bg-tile-lime opacity-75" />
            <span className="relative inline-flex h-3 w-3 items-center justify-center">
              <span className="h-1.5 w-1.5 rounded-full bg-tile-olive" />
            </span>
          </span>
          {locationName}
          <span aria-hidden="true" className="text-base leading-none">
            ⌄
          </span>
        </Link>
      </div>

      {/* Heading (84–188) */}
      <div className="flex items-start justify-between px-0 pb-4 pt-6">
        <h1 className="text-4xl font-semibold leading-[0.9] tracking-[-0.9px] text-ink">
          {t("home.heading1")} <br />
          <span className="text-accent">{t("home.heading2")}</span>
        </h1>
        <Link
          href={user ? "/perfil" : "/login"}
          aria-label={
            !loggedIn
              ? t("home.ariaProfile", { name: "Marta" })
              : firstName
                ? t("home.ariaProfile", { name: firstName })
                : t("home.ariaProfileNoName")
          }
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tile-blush text-lg font-medium text-ink"
        >
          {user && initial ? (
            initial
          ) : (
            <UserIcon className="h-5 w-5" />
          )}
        </Link>
      </div>

      {/* Composer (188–252) */}
      <div className="py-2">
        <HomeComposer />
      </div>

      {/* Finds mosaic (252–) — single container, radius 24.
          Mosaic rows (1a): three equal columns of 116.67px
          (358px content - 2× 4px gaps, divided by 3); tiles
          inside have straight corners. */}
      <section aria-label={t("home.mosaicLabel")} className="mt-6">
        {mosaicListings.length === 0 ? (
          <p className="py-16 text-center text-sm leading-5 text-ink-secondary">
            {t("home.noListings")}
          </p>
        ) : (
          <div className="flex flex-col gap-1 overflow-hidden rounded-3xl">
            {rows.map((row, i) =>
              row.length === 0 ? null : (
                <div key={i} className="flex h-[165px] gap-1">
                  {row.map((listing, j) => (
                    <MosaicTile
                      key={listing.id}
                      listing={listing}
                      className="h-full min-w-0 flex-1"
                      priority={i === 0 && j === 0}
                    />
                  ))}
                </div>
              ),
            )}
            {/* Row 4: the next two tiles + the "See all" promo */}
            <div className="flex h-[165px] gap-1">
              {row4.map((listing) => (
                <MosaicTile
                  key={listing.id}
                  listing={listing}
                  className="h-full min-w-0 flex-1"
                />
              ))}
              <Link
                href="/explorar"
                className="flex h-full min-w-0 flex-1 flex-col justify-end bg-tile-olive p-3"
              >
                <span className="text-lg font-medium leading-6 text-white hover:underline">
                  {t("home.seeAll")}
                  <br />
                  {t("home.finds")}
                </span>
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
