"use client";

import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import {
  SEARCH_RADIUS_MAX_KM,
  SEARCH_RADIUS_MIN_KM,
} from "@/lib/search-radius";

/**
 * Search-radius bottom sheet (Lucas, 2026-12-11): tapping the
 * location line on "Near you" opens it. A slider (the Settings
 * Distance card's styling: olive thumb, gradient fill) sets the
 * maximum distance; Done saves it and the top bar + results
 * follow. DS sheet pattern: Liquid Glass Regular, radius 28,
 * grabber, Title 3 Semibold — no X; the backdrop closes
 * without saving, like the other sheets.
 */
export default function RangeSheet({
  rangeKm,
  onClose,
  onSave,
}: {
  rangeKm: number;
  onClose: () => void;
  onSave: (km: number) => void;
}) {
  const { t } = useLanguage();
  const [draft, setDraft] = useState(rangeKm);
  const fillPct = (draft / SEARCH_RADIUS_MAX_KM) * 100;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("explore.rangeTitle")}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/35"
      onClick={onClose}
    >
      <div
        className="glass-regular w-full max-w-[560px] rounded-t-[28px] px-4 pb-8 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="mx-auto h-[5px] w-9 rounded-full bg-line"
        />
        <h2 className="mt-4 text-title-3 font-semibold text-ink">
          {t("explore.rangeTitle")}
        </h2>
        <p className="mt-1 text-body text-ink-secondary">
          {t("explore.rangeSub")}
        </p>

        <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-white px-4 py-4 shadow-small">
          <div className="flex items-center justify-between">
            <p className="text-subheadline font-semibold text-ink">
              {t("settings.maxDistance")}
            </p>
            <p className="text-subheadline font-semibold text-ink">
              {draft} km
            </p>
          </div>
          <div className="flex h-6 items-center">
            <label htmlFor="search-radius" className="sr-only">
              {t("settings.maxDistance")}
            </label>
            <input
              id="search-radius"
              type="range"
              min={SEARCH_RADIUS_MIN_KM}
              max={SEARCH_RADIUS_MAX_KM}
              step={1}
              value={draft}
              onChange={(e) => setDraft(Number(e.target.value))}
              className="h-1 w-full cursor-pointer appearance-none rounded-full [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-[#4f6b2e] [&::-moz-range-thumb]:shadow-[0_1px_1.5px_rgba(0,0,0,0.15)] [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-[#4f6b2e] [&::-webkit-slider-thumb]:shadow-[0_1px_1.5px_rgba(0,0,0,0.15)]"
              style={{
                background: `linear-gradient(to right, #4f6b2e 0%, #4f6b2e ${fillPct}%, #ece6de ${fillPct}%, #ece6de 100%)`,
              }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSave(draft)}
          className="bg-ink transition-colors hover:bg-ink/90 mt-5 flex h-[50px] w-full items-center justify-center rounded-full px-5 text-body font-semibold text-white"
        >
          {t("explore.rangeDone")}
        </button>
      </div>
    </div>
  );
}
