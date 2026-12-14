"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useFirstName } from "@/lib/use-first-name";
import {
  BoxieMessage,
  NavRow,
  Notice,
  Overline,
  TopBar,
} from "../../_components";

/**
 * 7e · Motivo + detalhes, confirmation (111:11082): success notice,
 * Boxie message confirming the block, "What happens next" rows, and a
 * full-width "Back to chats" footer. The top bar shows the back
 * button here, unlike the L8 build. The confirmation assumes the
 * "Also block João now" toggle was on — no variant is drawn for when
 * it was off.
 */
export default function PerfilDenunciarRetornoPage() {
  const { t } = useLanguage();
  const { firstName, loggedIn } = useFirstName();
  // The notice thanks the user by name (Lucas, 2026-12-10): the
  // logged-in user's first name, "Marta" only for guests (the Figma
  // demo), no name for a logged-in user without one on file.
  const noticeBody = !loggedIn
    ? t("retorno.noticeBody")
    : firstName
      ? t("retorno.noticeBodyNamed", { name: firstName })
      : t("retorno.noticeBodyNoName");
  return (
    <div className="mx-auto w-full max-w-[560px] px-4">
      <TopBar title={t("retorno.title")} />
      <div className="mt-3.5 flex flex-col gap-6">
        <Notice
          type="success"
          title={t("retorno.noticeTitle")}
          body={noticeBody}
        />
        <BoxieMessage text={t("retorno.boxie")} />

        <section
          aria-label={t("retorno.next")}
          className="flex flex-col gap-2"
        >
          <Overline>{t("retorno.next")}</Overline>
          <NavRow
            title={t("retorno.step1")}
            sub={t("retorno.step1sub")}
            chevron={false}
          />
          <NavRow
            title={t("retorno.step2")}
            sub={t("retorno.step2sub")}
            chevron={false}
          />
          <NavRow
            title={t("retorno.step3")}
            sub={t("retorno.step3sub")}
            chevron={false}
          />
        </section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line-focus bg-white shadow-[0_-6px_24px_rgba(42,33,27,0.06)]">
        <div className="mx-auto flex max-w-[560px] gap-2 px-5 pb-6 pt-2">
          <Link
            href="/mensagens"
            className="bg-ink transition-colors hover:bg-ink/90 flex h-[50px] flex-1 items-center justify-center rounded-full px-5 text-body font-semibold text-white"
          >
            {t("retorno.back")}
          </Link>
        </div>
      </div>
    </div>
  );
}
