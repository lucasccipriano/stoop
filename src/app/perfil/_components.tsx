"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useLanguage } from "@/context/LanguageContext";
import {
  ArrowLeftIcon,
  BoxieMark,
  SparklesIcon,
} from "@/components/icons";

/**
 * Shared pieces for the profile area — the "L · Conta, confiança &
 * suporte" section (Figma UI file QsaunIDhEukS4Ac8ru8dp6, node
 * 111:10841): 1e You, 1e.1 Your listings, 2e public profile, 3e
 * history, 4e notifications, 5e settings, 6e report/block, 7e reason
 * + confirmation. Values are copied from get_design_context of each
 * screen. Figma uses Inter for titles/overlines; the prototype only
 * loads DM Sans (see layout.tsx), so those render in DM Sans —
 * flagged in the report.
 */

/** Heroicons chevron-right (outline, stroke 1.5) — Figma "Mini" chevron. */
export function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
  );
}

/** Verified badge (Figma asset, 16px viewBox) — ink seal with a check,
 * shown next to the name on 1e (111:10842). Replaces the "Verified"
 * pill the L1 build used; same meaning, drawn form. */
export function VerifiedBadgeIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className={className}
    >
      <path
        d="M6.8092 2.08775C6.40381 1.95663 5.96497 1.97421 5.57137 2.13734C5.17777 2.30048 4.85516 2.59849 4.66138 2.97794L4.17984 3.91952C4.12262 4.03162 4.03145 4.12278 3.91935 4.18001L2.97718 4.66155C2.59773 4.85533 2.29971 5.17794 2.13658 5.57154C1.97345 5.96514 1.95586 6.40398 2.08698 6.80937L2.41319 7.81607C2.45191 7.93569 2.45191 8.06448 2.41319 8.1841L2.08758 9.1908C1.95646 9.59619 1.97405 10.035 2.13718 10.4286C2.30031 10.8222 2.59832 11.1448 2.97778 11.3386L3.91935 11.8202C4.03145 11.8774 4.12262 11.9685 4.17984 12.0806L4.66138 13.0228C4.85516 13.4023 5.17777 13.7003 5.57137 13.8634C5.96497 14.0266 6.40381 14.0441 6.8092 13.913L7.8159 13.5868C7.93552 13.5481 8.06431 13.5481 8.18393 13.5868L9.19063 13.9124C9.59595 14.0436 10.0347 14.0261 10.4283 13.8631C10.8219 13.7 11.1446 13.4022 11.3385 13.0228L11.82 12.0806C11.8772 11.9685 11.9684 11.8774 12.0805 11.8202L13.0227 11.3392C13.4022 11.1454 13.7003 10.8227 13.8635 10.429C14.0266 10.0352 14.0441 9.59627 13.9129 9.1908L13.5866 8.1841C13.5479 8.06448 13.5479 7.93569 13.5866 7.81607L13.9123 6.80937C14.0434 6.40405 14.0259 5.96526 13.8629 5.57167C13.6999 5.17808 13.402 4.85542 13.0227 4.66155L12.0805 4.18001C11.9684 4.12278 11.8772 4.03162 11.82 3.91952L11.339 2.97734C11.1453 2.59776 10.8225 2.29966 10.4288 2.13651C10.0351 1.97337 9.5961 1.95587 9.19063 2.08715L8.18393 2.41335C8.06431 2.45208 7.93552 2.45208 7.8159 2.41335L6.8092 2.08775ZM4.86929 7.8549L5.71408 7.01011L7.40366 8.70029L10.7834 5.32053L11.6288 6.16532L7.40366 10.3893L4.86929 7.8549Z"
        fill="#2A211B"
      />
    </svg>
  );
}

/** Camera outline (Figma asset, 20px viewBox) — dashed thumbnail, L7 toolbar. */
export function CameraIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M10 3.125C10.7313 3.125 11.458 3.14462 12.1796 3.18337C12.7745 3.21532 13.3112 3.54364 13.6266 4.04908L14.3109 5.14575C14.6118 5.62795 15.1156 5.94499 15.6783 6.02496C15.9945 6.06989 16.3096 6.11853 16.6233 6.17081C17.5007 6.31702 18.125 7.08886 18.125 7.97836V15C18.125 16.0355 17.2855 16.875 16.25 16.875H3.75C2.71447 16.875 1.875 16.0355 1.875 15V7.97835C1.875 7.08886 2.49927 6.31701 3.37666 6.17081C3.69044 6.11852 4.00546 6.06989 4.32167 6.02495C4.8844 5.94498 5.38817 5.62795 5.68907 5.14575L6.37341 4.04908C6.68881 3.54364 7.2255 3.21532 7.82042 3.18337C8.54203 3.14462 9.26872 3.125 10 3.125ZM13.75 10.625C13.75 12.6961 12.0711 14.375 10 14.375C7.92893 14.375 6.25 12.6961 6.25 10.625C6.25 8.55393 7.92893 6.875 10 6.875C12.0711 6.875 13.75 8.55393 13.75 10.625ZM15.625 8.75H15.6313V8.75625H15.625V8.75Z" />
    </svg>
  );
}

/** Photo/image outline (Figma asset, 20px viewBox) — L7 notes toolbar. */
export function PhotoIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M1.875 13.125L6.17418 8.82582C6.90641 8.09359 8.09359 8.09359 8.82583 8.82583L13.125 13.125M11.875 11.875L13.0492 10.7008C13.7814 9.96859 14.9686 9.96859 15.7008 10.7008L18.125 13.125M3.125 16.25H16.875C17.5654 16.25 18.125 15.6904 18.125 15V5C18.125 4.30964 17.5654 3.75 16.875 3.75H3.125C2.43464 3.75 1.875 4.30964 1.875 5V15C1.875 15.6904 2.43464 16.25 3.125 16.25ZM11.875 6.875H11.8813V6.88125H11.875V6.875ZM12.1875 6.875C12.1875 7.04759 12.0476 7.1875 11.875 7.1875C11.7024 7.1875 11.5625 7.04759 11.875 6.875Z" />
    </svg>
  );
}

/** Notice icons (Figma assets, 32px, filled). */
export function NoticeSuccessIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={className}>
      <path
        d="M3 16C3 8.8203 8.8203 3 16 3C23.1797 3 29 8.8203 29 16C29 23.1797 23.1797 29 16 29C8.8203 29 3 23.1797 3 16ZM20.8137 13.5812C21.1347 13.1318 21.0307 12.5073 20.5812 12.1863C20.1318 11.8653 19.5073 11.9693 19.1863 12.4188L14.8724 18.4582L12.7071 16.2929C12.3166 15.9024 11.6834 15.9024 11.2929 16.2929C10.9024 16.6834 10.9024 17.3166 11.2929 17.7071L14.2929 20.7071C14.5007 20.915 14.7895 21.0208 15.0825 20.9966C15.3754 20.9723 15.6429 20.8204 15.8137 20.5812L20.8137 13.5812Z"
        fill="#4F6B2E"
        fillRule="evenodd"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function NoticeWarningIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={className}>
      <path
        d="M3 16C3 8.8203 8.8203 3 16 3C23.1797 3 29 8.8203 29 16C29 23.1797 23.1797 29 16 29C8.8203 29 3 23.1797 3 16ZM16 11C16.5523 11 17 11.4477 17 12V17C17 17.5523 16.5523 18 16 18C15.4477 18 15 17.5523 15 17V12C15 11.4477 15.4477 11 16 11ZM16 22C16.5523 22 17 21.5523 17 21C17 20.4477 16.5523 20 16 20C15.4477 20 15 20.4477 15 21C15 21.5523 15.4477 22 16 22Z"
        fill="#A0700F"
        fillRule="evenodd"
        clipRule="evenodd"
      />
    </svg>
  );
}

/** Overline: Inter SemiBold 10px, lh 12, tracking 1.2, uppercase, secondary. */
export function Overline({ children }: { children: ReactNode }) {
  return (
    <p className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
      {children}
    </p>
  );
}

/**
 * Top bar (component 93:3673): 56px, px-12, py-6; back is a 44px surface
 * circle with a 20px arrow-left; title DM Sans SemiBold 15px/20px ink,
 * centred, with an optional 12px Regular secondary sub (1e.1 "Your
 * listings" shows "3 active · 1 reserved" under the title). Used on
 * L2–L5 and L7; L8 has no back button (7e-2 adds it back).
 */
export function TopBar({
  title,
  sub,
  backHref = "/perfil",
  showBack = true,
}: {
  title: string;
  sub?: string;
  backHref?: string;
  showBack?: boolean;
}) {
  const { t } = useLanguage();
  return (
    <div className="-mx-2 flex items-center gap-2 px-3 py-1.5">
      {showBack ? (
        <Link
          href={backHref}
          aria-label={t("common.back")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink hover:bg-line-subtle"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </Link>
      ) : (
        <span className="h-11 w-11 shrink-0" aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1 text-center">
        <h1 className="text-[15px] font-semibold leading-5 text-ink">
          {title}
        </h1>
        {sub && (
          <p className="text-xs leading-4 text-ink-secondary">{sub}</p>
        )}
      </div>
      <span className="h-11 w-11 shrink-0" aria-hidden="true" />
    </div>
  );
}

/**
 * Nav row (HF/Linha nav, 70:3068): bg surface, radius 20, px-16, py-12,
 * gap 12. Title DM Sans Medium 15px/20px ink; optional sub 13px/18px
 * secondary; optional lime badge (h-28, px-12, sparkles 12px, 13px);
 * 20px chevron. Rows with a badge are 52px tall, title-only 44px,
 * with a sub 66px. On 1e (111:10842) every row is 52px — pass `tall`
 * there (py-16 instead of py-12); other screens keep the L-flow heights.
 */
export function NavRow({
  title,
  sub,
  badge,
  href,
  onClick,
  chevron = true,
  tall = false,
}: {
  title: string;
  sub?: string;
  badge?: string;
  href?: string;
  onClick?: () => void;
  chevron?: boolean;
  tall?: boolean;
}) {
  const inner = (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-[15px] font-medium leading-5 text-ink">
          {title}
        </span>
        {sub && (
          <span className="text-[13px] leading-[18px] text-ink-secondary">
            {sub}
          </span>
        )}
      </span>
      {badge && (
        <span className="flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-full bg-tag-ai px-3 text-[13px] leading-[18px] text-ink">
          <SparklesIcon className="h-3 w-3 shrink-0" />
          {badge}
        </span>
      )}
      {chevron && (
        <ChevronRightIcon className="h-5 w-5 shrink-0 text-ink" />
      )}
    </>
  );
  const className =
    "flex items-center gap-3 rounded-[20px] bg-surface px-4 " +
    (tall ? "py-4" : "py-3") +
    (href
      ? " transition-shadow hover:shadow-[0_8px_20px_rgba(42,33,27,0.12)]"
      : "");
  if (href) {
    return (
      <Link href={href} className={className}>
        {inner}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${className} w-full text-left transition-shadow hover:shadow-[0_8px_20px_rgba(42,33,27,0.12)]`}
      >
        {inner}
      </button>
    );
  }
  return <div className={className}>{inner}</div>;
}

/** Stat (41:8577): overline label 10px + value DM Sans Medium 24px/30px.
 * The 2e/3e stats cards draw the value at 20px/26px — pass `small`
 * there (1e.1 keeps the 24px value). */
export function Stat({
  label,
  value,
  small = false,
}: {
  label: string;
  value: string;
  small?: boolean;
}) {
  return (
    <span className="flex flex-col gap-1">
      <span className="text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] text-ink-secondary">
        {label}
      </span>
      <span
        className={
          small
            ? "text-xl font-medium leading-[26px] tracking-[-0.4px] text-ink"
            : "text-2xl font-medium leading-[30px] tracking-[-0.48px] text-ink"
        }
      >
        {value}
      </span>
    </span>
  );
}

/** Filter chip (24:xx): h-32, px-12, radius full, 13px. The active
 * filter is the ink chip (per the Figma Chip doc: "Active is the ink
 * filter chip" — the peach/terracotta style is for answer chips, not
 * filters). The e screens (3e, 4e, 7e) all draw the active filter in
 * ink; the L builds used peach, corrected here. */
export function FilterChip({
  label,
  selected,
  onSelect,
}: {
  label: string;
  selected: boolean;
  onSelect?: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`flex h-8 shrink-0 items-center justify-center rounded-full border px-3 text-[13px] leading-[18px] ${
        selected
          ? "border-ink bg-ink font-medium text-white"
          : "border-line bg-white text-ink hover:border-ink hover:bg-surface"
      }`}
    >
      {label}
    </button>
  );
}

/**
 * Notice (41:8272/41:8273): radius 20, p-12, gap 12; 32px icon; overline
 * 10px (SUCCESS #3D5320 / WARNING #7A5408); title 15px SemiBold ink;
 * body 13px/18px (#3F4A2C / #5C4A22). Success bg #E9EFCB, warning #F6EBC8.
 */
export function Notice({
  type,
  title,
  body,
}: {
  type: "success" | "warning";
  title: string;
  body: string;
}) {
  const { t } = useLanguage();
  const isSuccess = type === "success";
  return (
    <div
      role="status"
      className={`flex items-start gap-3 rounded-[20px] p-3 ${
        isSuccess ? "bg-success-bg" : "bg-[#f6ebc8]"
      }`}
    >
      {isSuccess ? (
        <NoticeSuccessIcon className="h-8 w-8 shrink-0" />
      ) : (
        <NoticeWarningIcon className="h-8 w-8 shrink-0" />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p
          className={`text-[10px] font-semibold uppercase leading-3 tracking-[1.2px] ${
            isSuccess ? "text-[#3d5320]" : "text-[#7a5408]"
          }`}
        >
          {isSuccess ? t("notif.success") : t("notif.warning")}
        </p>
        <p className="text-[15px] font-semibold leading-5 text-ink">
          {title}
        </p>
        <p
          className={`text-[13px] leading-[18px] ${
            isSuccess ? "text-[#3f4a2c]" : "text-[#5c4a22]"
          }`}
        >
          {body}
        </p>
      </div>
    </div>
  );
}

/**
 * Boxie message (41:4752): 28px avatar with the 15px Boxie mark (no
 * background), text DM Sans Medium 16px/22px ink, optional sub 13px
 * secondary, gap 12.
 */
export function BoxieMessage({
  text,
  sub,
}: {
  text: string;
  sub?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center">
        <BoxieMark size={15} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-base font-medium leading-[22px] text-ink">
          {text}
        </span>
        {sub && (
          <span className="text-[13px] leading-[18px] text-ink-secondary">
            {sub}
          </span>
        )}
      </span>
    </div>
  );
}

/**
 * Toggle (57:1398): 48×28. On state is drawn: track #4F6B2E, white 24px
 * knob on the right. The off state is NOT drawn in Figma; it uses the
 * standard counterpart (track #DDD3C6, knob left).
 *
 * Uncontrolled by default (its own state, as drawn). Pass
 * `checked` + `onCheckedChange` to control it — Settings'
 * "Use my location" does, because its state is the profile's
 * location_status, not the switch's (Lucas, 2026-12-11).
 */
export function Toggle({
  label,
  defaultOn = true,
  checked,
  onCheckedChange,
  disabled,
}: {
  label: string;
  defaultOn?: boolean;
  checked?: boolean;
  onCheckedChange?: (next: boolean) => void;
  disabled?: boolean;
}) {
  const [internal, setInternal] = useState(defaultOn);
  const on = checked ?? internal;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => {
        if (onCheckedChange) onCheckedChange(!on);
        else setInternal((v) => !v);
      }}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-60 ${
        on ? "bg-[#4f6b2e]" : "bg-[#ddd3c6]"
      }`}
    >
      <span
        className={`absolute top-[2px] h-6 w-6 rounded-full bg-white shadow-[0_3px_4px_rgba(42,33,27,0.16)] transition-all ${
          on ? "left-[22px]" : "left-[2px]"
        }`}
      />
    </button>
  );
}

/**
 * Setting row (57:1404): bg surface, radius 20, px-16, py-12, gap 12;
 * title 15px Medium, sub 13px secondary, toggle on the right.
 */
export function SettingRow({
  title,
  sub,
  defaultOn,
  checked,
  onCheckedChange,
  disabled,
}: {
  title: string;
  sub: string;
  defaultOn?: boolean;
  checked?: boolean;
  onCheckedChange?: (next: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 rounded-[20px] bg-surface px-4 py-3">
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-[15px] font-medium leading-5 text-ink">
          {title}
        </span>
        <span className="text-[13px] leading-[18px] text-ink-secondary">
          {sub}
        </span>
      </span>
      <Toggle
        label={title}
        defaultOn={defaultOn}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
      />
    </div>
  );
}

/**
 * Item row (35:64): bg surface, radius 24, pl-8 pr-16 py-8, gap 12;
 * thumbnail 72×72 radius 16; title 15px Medium ink; meta 13px secondary.
 * The dashed variant (donated lamp) has a dashed border box with a 24px
 * camera icon in secondary, instead of a photo.
 * `large` (3e rows, 4e offer row): p-12, title 16px/22px, meta 14px/20px.
 * `boldTitle` (3e rows): the title is SemiBold — Figma draws row 1
 * Medium and rows 2–3 SemiBold, almost certainly a slip; 600 for all.
 */
export function ItemThumbRow({
  image,
  imageAlt,
  title,
  meta,
  dashed,
  large = false,
  boldTitle = false,
  trailing,
}: {
  image?: string;
  imageAlt?: string;
  title: string;
  meta: string;
  dashed?: boolean;
  large?: boolean;
  boldTitle?: boolean;
  /** Right-end content, e.g. the ⋮ menu button on Your listings. */
  trailing?: ReactNode;
}) {
  return (
    <div
      className={`flex items-center gap-3 rounded-3xl bg-surface ${
        large ? "p-3" : "py-2 pl-2 pr-4"
      }`}
    >
      {dashed ? (
        <span
          aria-hidden="true"
          className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-2xl border border-dashed border-[#ddd3c6]"
        >
          <CameraIcon className="h-6 w-6 text-ink-secondary" />
        </span>
      ) : (
        <Image
          src={image ?? ""}
          alt={imageAlt ?? ""}
          width={144}
          height={144}
          className="h-[72px] w-[72px] shrink-0 rounded-2xl object-cover"
          loading="lazy"
        />
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span
          className={`${
            large
              ? "text-base leading-[22px] tracking-[-0.32px]"
              : "text-[15px] leading-5"
          } ${boldTitle ? "font-semibold" : "font-medium"} text-ink`}
        >
          {title}
        </span>
        <span
          className={`${
            large ? "text-sm leading-5" : "text-[13px] leading-[18px]"
          } text-ink-secondary`}
        >
          {meta}
        </span>
      </span>
      {trailing}
    </div>
  );
}

/** AI tag (26:5): lime pill h-28, px-12, sparkles 12px, text 13px. */
export function AiTag({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-7 items-center justify-center gap-1.5 self-center rounded-full bg-tag-ai px-3 text-[13px] leading-[18px] text-ink">
      <SparklesIcon className="h-3 w-3 shrink-0" />
      {children}
    </span>
  );
}
