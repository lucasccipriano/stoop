"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import {
  BoxieMessage,
  CameraIcon,
  FilterChip,
  Overline,
  PhotoIcon,
  SettingRow,
  TopBar,
} from "../../_components";
import {
  ArrowRightIcon,
  MicIcon,
} from "@/components/icons";

const REASONS: {
  value: string;
  labelKey:
    | "motivo.reason1"
    | "motivo.reason2"
    | "motivo.reason3"
    | "motivo.reason4"
    | "motivo.reason5";
}[] = [
  { value: "Scam or fake listing", labelKey: "motivo.reason1" },
  { value: "Rude or unsafe", labelKey: "motivo.reason2" },
  { value: "No-show", labelKey: "motivo.reason3" },
  { value: "Not as described", labelKey: "motivo.reason4" },
  { value: "Something else", labelKey: "motivo.reason5" },
];

/**
 * 7e · Motivo + detalhes (111:11063): Boxie message, reason chips ("Rude
 * or unsafe" selected), notes field with the note as drawn, "Also block
 * João now" toggle (drawn On), and the action tray with "Send report"
 * → the confirmation screen. The notes toolbar has only three buttons
 * (photo, gallery, dictate) and the tray has only the action row — no
 * composer, unlike the L7 build. The reason chips use the ink active
 * style, as drawn.
 */
export default function PerfilDenunciarMotivoPage() {
  const { t } = useLanguage();
  const [reason, setReason] = useState("Rude or unsafe");

  return (
    <div className="mx-auto w-full max-w-[560px] px-4 pb-28">
      <TopBar title={t("motivo.title")} />
      <div className="mt-3.5 flex flex-col gap-6">
        <BoxieMessage text={t("motivo.boxie")} />

        <section aria-label={t("motivo.reason")} className="flex flex-col gap-2">
          <Overline>{t("motivo.reason")}</Overline>
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label={t("motivo.reasonGroup")}
          >
            {REASONS.map(({ value, labelKey }) => (
              <FilterChip
                key={value}
                label={t(labelKey)}
                selected={reason === value}
                onSelect={() => setReason(value)}
              />
            ))}
          </div>
        </section>

        <section aria-label={t("motivo.what")} className="flex flex-col gap-2">
          <Overline>{t("motivo.what")}</Overline>
          <div className="flex h-[120px] flex-col gap-2 rounded-3xl border border-line bg-white pb-2 pl-4 pr-2 pt-4">
            <label htmlFor="report-notes" className="sr-only">
              {t("motivo.what")}
            </label>
            <textarea
              id="report-notes"
              defaultValue={t("motivo.note")}
              rows={2}
              className="min-h-0 w-full flex-1 resize-none bg-transparent text-[15px] leading-[22px] text-ink-tertiary focus:outline-none"
            />
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={t("motivo.addPhoto")}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-surface"
              >
                <CameraIcon className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label={t("motivo.addGallery")}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-surface"
              >
                <PhotoIcon className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label={t("motivo.dictate")}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-surface"
              >
                <MicIcon className="h-5 w-5" />
              </button>
              <span className="min-w-0 flex-1" aria-hidden="true" />
            </div>
          </div>
        </section>

        <SettingRow
          title={t("motivo.blockNow")}
          sub={t("motivo.unblock")}
        />
      </div>

      <div className="fixed inset-x-3 bottom-[18px] z-40 mx-auto w-[calc(100%-24px)] max-w-[536px]">
        <div className="flex flex-col gap-1.5 rounded-[28px] bg-surface p-2 shadow-[0_-6px_12px_rgba(42,33,27,0.06)]">
          <div className="flex items-center gap-2 pb-0.5 pl-3 pr-1.5 pt-1">
            <p className="min-w-0 flex-1 text-sm leading-5 text-ink-secondary">
              {t("motivo.private")}
            </p>
            <Link
              href="/perfil/denunciar/retorno"
              className="bg-ink transition-colors hover:bg-ink/90 flex h-[50px] shrink-0 items-center justify-center gap-2 rounded-full px-5 text-body font-semibold text-white"
            >
              {t("motivo.send")}
              <ArrowRightIcon className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
