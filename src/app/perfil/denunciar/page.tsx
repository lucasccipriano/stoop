"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { AiTag, BoxieMessage, NavRow } from "../_components";
import {
  ArrowLeftIcon,
  EllipsisVerticalIcon,
  MicIcon,
} from "@/components/icons";

/**
 * 6e · Denunciar ou bloquear (111:11037): the chat with João Pedro,
 * dimmed by a scrim, with the bottom sheet open. The sheet has three
 * rows: "Report João" → the reason screen, "Block João" (no
 * confirmation screen is drawn in Figma), "View profile" → the public
 * profile screen (2e). Tapping the scrim goes back to /perfil, where
 * the flow started.
 */
export default function PerfilDenunciarPage() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto w-full max-w-[560px] px-5">
      {/* Backdrop: the chat as drawn in L6, inert behind the scrim. */}
      <div aria-hidden="true" className="flex flex-col">
        <div className="-mx-2 flex items-center gap-2 px-3 py-1.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink">
            <ArrowLeftIcon className="h-4 w-4" />
          </span>
          <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-tile-sky">
            <Image
              src="/listings/joao-avatar.png"
              alt=""
              width={80}
              height={80}
              className="h-full w-full object-cover"
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold leading-5 text-ink">
              João Pedro
            </span>
            <span className="block text-xs leading-4 text-ink">{t("report.available")}</span>
          </span>
          <span className="flex w-24 shrink-0 items-center justify-end">
            <span className="flex h-11 w-11 items-center justify-center rounded-full text-ink">
              <EllipsisVerticalIcon className="h-5 w-5" />
            </span>
          </span>
        </div>

        <div className="mt-2 flex flex-col gap-6">
          <div className="rounded-[28px] border border-line-focus px-4 py-3">
            <div className="flex items-center gap-3">
              <Image
                src="/listings/tonstad-desk.png"
                alt=""
                width={128}
                height={128}
                className="h-16 w-16 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0">
                <p className="text-sm leading-[22px] tracking-[-0.28px] text-ink">
                  TONSTAD - Office desk, oak veneer
                </p>
                <p className="mt-1 text-sm leading-5 text-ink-secondary">
                  €90 · {t("report.available")}
                </p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <span className="flex h-9 flex-1 items-center justify-center rounded-full bg-surface px-4 text-sm font-semibold tracking-[-0.28px] text-ink">
                {t("report.makeOffer")}
              </span>
              <span className="flex h-9 flex-1 items-center justify-center rounded-full bg-ink px-4 text-sm font-semibold tracking-[-0.28px] text-white">
                {t("report.reserve")}
              </span>
            </div>
          </div>

          <AiTag>{t("report.aiTag")}</AiTag>

          <BoxieMessage text={t("report.boxieHi")} />
        </div>

        <div className="mt-6 flex justify-center pb-24">
          <div className="flex h-12 w-full max-w-[358px] items-center gap-1 rounded-full border border-line-focus bg-white p-1">
            <span className="min-w-0 flex-1 px-2 text-[15px] leading-[22px] text-ink-tertiary">
              {t("report.write")}
            </span>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface text-ink">
              <MicIcon className="h-5 w-5" />
            </span>
          </div>
        </div>
      </div>

      <Link
        href="/perfil"
        aria-label={t("report.closeAria")}
        className="fixed inset-0 z-40 bg-[#1f171273]"
      />

      <div className="fixed inset-x-0 bottom-0 z-50">
        <div className="mx-auto w-full max-w-[560px] rounded-t-[28px] bg-white px-5 pb-[34px] pt-3">
          <div className="flex flex-col gap-2">
            <span
              aria-hidden="true"
              className="mx-auto h-1 w-10 rounded-[2px] bg-[#d9d4cc]"
            />
            <div className="flex flex-col gap-0.5 py-2">
              <h1 className="text-xl font-medium leading-[26px] tracking-[-0.4px] text-ink">
                João Pedro
              </h1>
              <p className="text-[13px] leading-[18px] text-ink-secondary">
                {t("report.chatAbout")}
              </p>
            </div>
            <NavRow
              title={t("report.report")}
              sub={t("report.reportSub")}
              href="/perfil/denunciar/motivo"
            />
            <NavRow
              title={t("report.block")}
              sub={t("report.blockSub")}
            />
            <NavRow
              title={t("report.viewProfile")}
              sub={t("report.viewSub")}
              href="/perfil/publico"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
