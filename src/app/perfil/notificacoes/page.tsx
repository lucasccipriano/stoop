"use client";

import { useState } from "react";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  ChevronRightIcon,
  FilterChip,
  ItemThumbRow,
  Notice,
  Overline,
  TopBar,
} from "../_components";

type Filter = "All" | "Pick up" | "Delivery" | "Offers" | "Saved";

const FILTER_KEYS: Record<
  Filter,
  "notif.all" | "notif.pickup" | "notif.delivery" | "notif.offers" | "notif.saved"
> = {
  All: "notif.all",
  "Pick up": "notif.pickup",
  Delivery: "notif.delivery",
  Offers: "notif.offers",
  Saved: "notif.saved",
};

const FILTERS: Filter[] = ["All", "Pick up", "Delivery", "Offers", "Saved"];

/**
 * 4e · Notificações (111:10975): filter chips, "Today" (warning notice
 * with the bed thumbnail, offer row) and "Earlier" (back-on-Stoop row,
 * success notice). No bottom nav on this screen (hidden via BottomNav).
 *
 * 4e vs the L4 build: the filter row is new; margins are 16px with a
 * 32px body gap (Today inner gap 16, Earlier inner gap 8); the Boxie
 * message is gone; the warning notice is a different composition —
 * 72px bed thumbnail and a chevron, with only a small 14px info icon
 * next to the WARNING eyebrow, no 32px icon; the offer row is the
 * large variant (p-12, 16px title) while the Earlier row keeps the
 * tight variant. The chips filter the items: Pick up → the pickup
 * notice, Offers → the offer row, Saved → the back-on-Stoop row,
 * Delivery → nothing yet (Stoops has no delivery flow), and the
 * report notice only shows under All. All four notifications are
 * Figma demo content with no live source yet, and the warning
 * notice's chevron has no destination drawn.
 */
export default function PerfilNotificacoesPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [filter, setFilter] = useState<Filter>("All");
  const showPickup = filter === "All" || filter === "Pick up";
  const showOffer = filter === "All" || filter === "Offers";
  const showBack = filter === "All" || filter === "Saved";
  const showReport = filter === "All";

  return (
    <div className="mx-auto w-full max-w-[560px] px-4">
      <TopBar title={t("notif.title")} />
      <div className="mt-4 flex flex-col gap-8">
        <div
          className="flex items-center gap-1.5 overflow-clip"
          role="group"
          aria-label={t("notif.title")}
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

        {(showPickup || showOffer) && !user && (
          <section aria-label={t("notif.today")} className="flex flex-col gap-4">
            <Overline>{t("notif.today")}</Overline>
            {showPickup && (
              <div className="flex items-center gap-4 rounded-3xl bg-[#f6ebc8] p-4">
                <Image
                  src="/listings/cherry-bed.jpg"
                  alt=""
                  width={144}
                  height={144}
                  className="h-[72px] w-[72px] shrink-0 rounded-2xl object-cover"
                  loading="lazy"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="flex items-center gap-1 text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-[#7a5408]">
                    <span
                      aria-hidden="true"
                      className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[#a0700f] text-[10px] font-bold leading-none text-white"
                    >
                      !
                    </span>
                    {t("notif.warning")}
                  </p>
                  <p className="text-[15px] font-semibold leading-5 text-ink">
                    {t("notif.pickupTitle")}
                  </p>
                  <p className="text-sm leading-5 text-[#5c4a22]">
                    {t("notif.pickupBody")}
                  </p>
                </div>
                <ChevronRightIcon className="h-5 w-5 shrink-0 text-ink" />
              </div>
            )}
            {showOffer && (
              <ItemThumbRow
                image="/listings/tonstad-desk.png"
                imageAlt=""
                title={t("notif.offerTitle")}
                meta={t("notif.offerMeta")}
                large
              />
            )}
          </section>
        )}

        {(showBack || showReport) && !user && (
          <section aria-label={t("notif.earlier")} className="flex flex-col gap-2">
            <Overline>{t("notif.earlier")}</Overline>
            {showBack && (
              <ItemThumbRow
                image="/listings/tonstad-desk.png"
                imageAlt=""
                title={t("notif.backTitle")}
                meta={t("notif.backMeta")}
              />
            )}
            {showReport && (
              <Notice
                type="success"
                title={t("notif.reportTitle")}
                body={t("notif.reportBody")}
              />
            )}
          </section>
        )}

        {user && (
          <p className="py-8 text-center text-[15px] leading-[22px] text-ink-secondary">
            {t("notif.empty")}
          </p>
        )}
      </div>
    </div>
  );
}
