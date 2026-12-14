"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  BoxieMessage,
  FilterChip,
  ItemThumbRow,
  Stat,
  TopBar,
} from "../_components";
import {
  deleteUserListing,
  updateUserListing,
  useMyListings,
} from "@/lib/user-listings";
import { deleteListingFromSupabase } from "@/lib/listings-db";
import { formatPrice } from "@/lib/format";
import DeleteConfirmSheet from "@/components/DeleteConfirmSheet";
import {
  EllipsisVerticalIcon,
  PencilIcon,
  TrashIcon,
} from "@/components/icons";
import type { Listing } from "@/data/listings";

type Filter = "Active" | "Sold" | "Expired";

/**
 * 1e.1 · Your listings (111:10876): stats for the week, filter chips,
 * the seller's own listings, a Boxie renewal message and a footer
 * button to sell something new. No bottom nav on this screen (hidden
 * via BottomNav, like the other /perfil/* sub-screens).
 *
 * Real data: the rows are the seller's own listings — this browser's
 * plus their Supabase rows (useMyListings) — and the counts in the
 * sub-line and the Active chip come from them. Active = Available /
 * Reserved / Available again; Sold = Collected; Expired has no rows
 * yet, because listings have no expiry concept in the prototype.
 * The stats (Views 48 / Saves 11 / Offers 2 / Chats 5) are Figma demo
 * values with no analytics source yet, so the stats card only shows
 * for the logged-out demo — logged in, it is hidden instead of
 * showing fake numbers. The Boxie renewal block is Figma demo copy
 * too (no expiry concept, no live €160 source): same rule, it only
 * shows logged out. The "Renew" action sets the bed's local price
 * to €160 in the demo flow.
 */
export default function PerfilAnunciosPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();
  const listings = useMyListings();
  const [filter, setFilter] = useState<Filter>("Active");
  const [boxieDismissed, setBoxieDismissed] = useState(false);
  /** ⋮ menu (Lucas, 2026-12-11): one open at a time, per listing. */
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  /** Listing awaiting delete confirmation (null = no sheet). */
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Escape closes the ⋮ menu, like the attach menu in the sell flow.
  useEffect(() => {
    if (!openMenuId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenuId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openMenuId]);

  /**
   * Delete (Lucas, 2026-12-11): the database first, then the
   * local copy — a failed delete keeps the listing and shows
   * the error in the sheet instead of losing it. The local
   * removal notifies the storage hooks, so the row disappears
   * at once. Favourites of the deleted listing simply stop
   * matching and show the empty state.
   */
  async function handleDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    // Logged in: the database first, then the local copy — a
    // failed delete keeps the listing and shows the error in
    // the sheet instead of losing it. Guests have no remote
    // copy, so the local delete is the whole job.
    if (user?.id) {
      const ok = await deleteListingFromSupabase(deleteTarget.id, user.id);
      if (!ok) {
        setDeleteError(t("listings.deleteFailed"));
        setDeleting(false);
        return;
      }
    }
    deleteUserListing(deleteTarget.id, user?.id ?? null);
    setDeleting(false);
    setDeleteTarget(null);
  }

  const isActive = (l: Listing) =>
    l.status === "Available" ||
    l.status === "Reserved" ||
    l.status === "Available again";
  const active = listings.filter(isActive);
  const reserved = listings.filter((l) => l.status === "Reserved");
  const sold = listings.filter((l) => l.status === "Collected");
  const visible =
    filter === "Active" ? active : filter === "Sold" ? sold : [];
  const bed = listings.find(
    (l) => l.category === "Beds" || /bed/i.test(l.title),
  );

  function renewBed() {
    if (bed) updateUserListing(bed.id, { priceCents: 16000 }, user?.id ?? null);
    setBoxieDismissed(true);
  }

  return (
    <div className="mx-auto w-full max-w-[560px] px-4 pb-28">
      <TopBar
        title={t("listings.title")}
        sub={t("listings.sub", {
          active: String(active.length),
          reserved: String(reserved.length),
        })}
      />
      <div className="mt-3.5 flex flex-col gap-6">
        {!user && (
          <div className="flex items-center justify-between rounded-3xl bg-surface p-4">
            <Stat label={t("listings.views")} value="48" />
            <Stat label={t("listings.saves")} value="11" />
            <Stat label={t("listings.offers")} value="2" />
            <Stat label={t("listings.chats")} value="5" />
          </div>
        )}

        <div className="flex flex-col gap-4">
          <div
            className="flex items-center gap-1.5"
            role="group"
            aria-label={t("listings.title")}
          >
            <FilterChip
              label={t("listings.active", { n: String(active.length) })}
              selected={filter === "Active"}
              onSelect={() => setFilter("Active")}
            />
            <FilterChip
              label={t("listings.sold")}
              selected={filter === "Sold"}
              onSelect={() => setFilter("Sold")}
            />
            <FilterChip
              label={t("listings.expired")}
              selected={filter === "Expired"}
              onSelect={() => setFilter("Expired")}
            />
          </div>

          {visible.length === 0 ? (
            <p className="py-8 text-center text-[15px] leading-[22px] text-ink-secondary">
              {t("listings.empty")}
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {visible.map((l) => (
                <li key={l.id} className="relative">
                  <ItemThumbRow
                    image={l.image}
                    imageAlt={l.imageAlt}
                    title={l.title}
                    meta={`${formatPrice(l.priceCents)} · ${l.status}${
                      l.status === "Reserved" && l.pickup
                        ? ` · ${l.pickup}`
                        : ""
                    }`}
                    trailing={
                      <button
                        type="button"
                        aria-label={t("listings.options")}
                        aria-expanded={openMenuId === l.id}
                        onClick={() =>
                          setOpenMenuId(openMenuId === l.id ? null : l.id)
                        }
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-line-subtle"
                      >
                        <EllipsisVerticalIcon className="h-5 w-5" />
                      </button>
                    }
                  />
                  {/* ⋮ menu (Lucas, 2026-12-11): Edit opens the
                      listing's fields in the sell flow
                      (/publicar?edit=<id>); Delete asks first in
                      a sheet, then removes it from the app and
                      the database. Same menu pattern as the
                      attach menu: an overlay tap closes it. */}
                  {openMenuId === l.id && (
                    <>
                      <button
                        type="button"
                        aria-label={t("listings.options")}
                        tabIndex={-1}
                        onClick={() => setOpenMenuId(null)}
                        className="fixed inset-0 z-40 cursor-default"
                      />
                      <div
                        role="menu"
                        className="absolute right-2 top-[calc(100%-8px)] z-50 w-[220px] rounded-[20px] border border-line bg-white p-1.5 shadow-[0_12px_28px_rgba(42,33,27,0.16)]"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenuId(null);
                            router.push(`/publicar?edit=${l.id}`);
                          }}
                          className="flex h-12 w-full items-center gap-3 rounded-2xl px-3 text-left text-[15px] font-medium leading-[22px] text-ink hover:bg-surface"
                        >
                          <PencilIcon className="h-5 w-5 shrink-0" />
                          {t("listings.edit")}
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenuId(null);
                            setDeleteTarget(l);
                            setDeleteError(null);
                          }}
                          className="flex h-12 w-full items-center gap-3 rounded-2xl px-3 text-left text-[15px] font-medium leading-[22px] text-accent hover:bg-surface"
                        >
                          <TrashIcon className="h-5 w-5 shrink-0" />
                          {t("listings.delete")}
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {bed && !user && !boxieDismissed && (
          <div className="flex flex-col gap-4">
            <BoxieMessage text={t("listings.boxie")} />
            <div className="flex items-center gap-2 pl-9">
              <button
                type="button"
                onClick={renewBed}
                className="flex h-8 items-center justify-center rounded-full bg-ink px-3 text-[13px] font-medium leading-[18px] text-white hover:bg-ink/90"
              >
                {t("listings.renew")}
              </button>
              <button
                type="button"
                onClick={() => setBoxieDismissed(true)}
                className="flex h-8 items-center justify-center rounded-full bg-white px-3 text-[13px] font-medium leading-[18px] text-ink hover:bg-surface"
              >
                {t("listings.keep")}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line-focus bg-white shadow-[0_-6px_24px_rgba(42,33,27,0.06)]">
        <div className="mx-auto flex max-w-[560px] gap-2 px-5 pb-7 pt-2">
          <Link
            href="/publicar"
            className="bg-ink transition-colors hover:bg-ink/90 flex h-[50px] flex-1 items-center justify-center rounded-full px-5 text-body font-semibold text-white"
          >
            {t("listings.sellNew")}
          </Link>
        </div>
      </div>

      {deleteTarget && (
        <DeleteConfirmSheet
          listing={deleteTarget}
          busy={deleting}
          error={deleteError}
          onClose={() => {
            if (!deleting) setDeleteTarget(null);
          }}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
