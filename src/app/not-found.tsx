"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-8">
      <h1 className="text-title-1 font-semibold text-ink">{t("notfound.title")}</h1>
      <p className="mt-4 text-ink-secondary">
        {t("notfound.body")}
      </p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-full bg-ink px-4 py-3 text-base font-semibold text-white hover:bg-ink/90"
      >
        {t("notfound.back")}
      </Link>
    </div>
  );
}
