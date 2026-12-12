"use client";

import { XIcon } from "@/components/icons";

/**
 * Feedback Notice (DS Feedback, 28:2) as drawn in A3b (error) and A4b
 * (info): coloured card, 32px icon circle, eyebrow label, bold title,
 * secondary body. Error is blush with a red X; info is light blue
 * with a blue "i".
 */
export function Notice({
  variant,
  eyebrow,
  title,
  body,
}: {
  variant: "error" | "info";
  eyebrow: string;
  title: string;
  body: string;
}) {
  const isError = variant === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex gap-3 rounded-2xl p-4 ${
        isError ? "bg-accent-soft" : "bg-info-bg"
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white ${
          isError ? "bg-[#c0392b]" : "bg-[#2f6fdb]"
        }`}
      >
        {isError ? (
          <XIcon className="h-4 w-4" />
        ) : (
          <span className="text-base font-semibold leading-none">i</span>
        )}
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span
          className={`text-[11px] font-semibold uppercase leading-[14px] tracking-[1px] ${
            isError ? "text-[#c0392b]" : "text-[#2f6fdb]"
          }`}
        >
          {eyebrow}
        </span>
        <span className="text-[15px] font-semibold leading-5 text-ink">
          {title}
        </span>
        <span className="text-sm leading-5 text-ink-secondary">
          {body}
        </span>
      </span>
    </div>
  );
}
