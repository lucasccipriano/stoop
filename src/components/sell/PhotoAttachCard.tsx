"use client";

import { useRef, useState, type RefObject } from "react";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";
import { fileToDataUrl } from "@/lib/sell-draft";

/**
 * The photo attach card, shared by the sell flow (SellPhotos,
 * Figma 5a) and the give flow in the Boxie chat (Lucas,
 * 2026-12-10): the same component in both, so the give attach
 * is exactly the sell attach — not the /doar K1 armchair tile.
 *
 * A dashed card: the ExampleFan while empty, a 3-column grid
 * of thumbnails once photos are added, then "Add a photo" +
 * the Take photo / Gallery buttons. The camera itself stays
 * in the parent (it opens its own full-screen dialog); this
 * card only calls `onTakePhoto`. The hidden gallery input
 * lives here, but the parent keeps the ref so its ActionTray
 * can open the gallery too.
 *
 * The in-app camera (getUserMedia) only exists in secure
 * contexts — HTTPS or localhost. Opened over plain HTTP (the
 * phone on the LAN/hotspot address), it is unavailable and
 * "Take photo" dead-ended (Lucas, 2026-12-12). So the card
 * also carries a native capture input (`capture="environment"`):
 * when getUserMedia is missing, the button opens the phone's
 * own camera instead, which works in any context. The parent
 * can pass `cameraFileRef` to reach the same input from its
 * tray and its camera-error fallback.
 */
export default function PhotoAttachCard({
  photos,
  onPhotosChange,
  onTakePhoto,
  fileRef,
  cameraFileRef,
  maxPhotos = 5,
  className = "",
}: {
  photos: string[];
  onPhotosChange: (photos: string[]) => void;
  /** Open the parent's camera (full-screen dialog). */
  onTakePhoto: () => void;
  /** The hidden gallery input's ref — the parent's tray uses it too. */
  fileRef: RefObject<HTMLInputElement | null>;
  /** The hidden native-camera input's ref — the parent's tray
   * and camera-error fallback use it too. Optional: without
   * it the card keeps its own ref for the button fallback. */
  cameraFileRef?: RefObject<HTMLInputElement | null>;
  maxPhotos?: number;
  className?: string;
}) {
  const { t } = useLanguage();
  const [readError, setReadError] = useState<string | null>(null);
  const ownCameraRef = useRef<HTMLInputElement | null>(null);
  const captureRef = cameraFileRef ?? ownCameraRef;

  /** In-app camera when it can exist (secure context);
   * otherwise the phone's own camera via the capture input. */
  function handleTakePhoto() {
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.mediaDevices?.getUserMedia === "function"
    ) {
      onTakePhoto();
    } else {
      captureRef.current?.click();
    }
  }

  async function addFiles(files: FileList | null) {
    if (!files) return;
    setReadError(null);
    const next = [...photos];
    for (const file of Array.from(files)) {
      if (next.length >= maxPhotos) break;
      if (!file.type.startsWith("image/")) continue;
      try {
        next.push(await fileToDataUrl(file));
      } catch {
        setReadError(t("photos.readError"));
      }
    }
    onPhotosChange(next);
  }

  return (
    <div
      className={`fade-in flex flex-col items-center gap-3 rounded-[24px] border-[1.5px] border-dashed border-[#ddd3c6] bg-white px-4 pb-4 pt-5 text-center ${className}`}
    >
      {photos.length === 0 ? (
        <ExampleFan />
      ) : (
        <ul className="grid w-full grid-cols-3 gap-2">
          {photos.map((src, i) => (
            <li key={`${src.slice(-24)}-${i}`} className="relative">
              <Image
                src={src}
                alt={t("photos.alt", { n: i + 1 })}
                width={400}
                height={300}
                unoptimized
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
              <button
                type="button"
                aria-label={t("photos.remove", { n: i + 1 })}
                onClick={() =>
                  onPhotosChange(photos.filter((_, j) => j !== i))
                }
                className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-ink/80 text-base text-white hover:bg-ink/90"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="text-base font-medium leading-[22px] text-ink">
        {t("photos.add")}
      </p>
      <p className="-mt-1 text-[13px] leading-[18px] text-ink-secondary">
        {t("photos.addSub")}
      </p>

      <div className="flex w-full gap-2 pt-1.5">
        <button
          type="button"
          onClick={handleTakePhoto}
          disabled={photos.length >= maxPhotos}
          className="bg-ink transition-colors hover:bg-ink/90 flex h-[50px] flex-1 items-center justify-center gap-2 rounded-full px-5 text-body font-semibold text-white disabled:opacity-40"
        >
          <CameraIcon className="h-5 w-5" />
          {t("photos.take")}
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={photos.length >= maxPhotos}
          className="glass-regular flex h-[50px] shrink-0 items-center justify-center rounded-full px-5 text-body font-semibold text-ink disabled:opacity-40"
        >
          {t("photos.gallery")}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          aria-label={t("photos.chooseGallery")}
          onChange={(e) => {
            void addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        {/* Native camera (one photo per open): the fallback
            when the in-app camera cannot exist, and the
            parents' fallback when it fails. */}
        <input
          ref={captureRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          aria-label={t("photos.take")}
          onChange={(e) => {
            void addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {readError && (
        <p role="alert" className="text-sm font-medium text-red-800">
          {readError}
        </p>
      )}
    </div>
  );
}

/** Heroicons camera (outline) — no camera icon exists in icons.tsx. */
function CameraIcon({ className }: { className?: string }) {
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
      <path d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
      <path d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
    </svg>
  );
}

/**
 * Fan of 3 example photos from 5a (76×88, rounded 16, on sky/sage/
 * blush tiles, rotated -4° / +3° / +4°). Figma shows three angles of
 * the sideboard; the prototype has only one sideboard photo, so the
 * same photo is cropped three ways — replace with real angles when
 * Boxie can analyse the seller's photos.
 */
function ExampleFan() {
  return (
    <div className="relative h-[120px] w-[190px]" aria-hidden="true">
      <div className="absolute left-[22px] top-[12.7px] flex h-[93px] w-[82px] items-center justify-center">
        <div className="-rotate-4">
          <div className="relative h-[88px] w-[76px] overflow-hidden rounded-2xl bg-tile-sky">
            <Image
              src="/figma/photos/nightstand.png"
              alt=""
              width={300}
              height={300}
              className="h-full w-full object-contain p-2"
            />
          </div>
        </div>
      </div>
      <div className="absolute left-[91.39px] top-5 flex h-[92px] w-[80.5px] items-center justify-center">
        <div className="rotate-3">
          <div className="relative h-[88px] w-[76px] overflow-hidden rounded-2xl bg-tile-sage">
            <Image
              src="/figma/photos/lamp.png"
              alt=""
              width={300}
              height={300}
              className="h-full w-full object-contain p-2"
            />
          </div>
        </div>
      </div>
      <div className="absolute left-[49.86px] top-3 flex h-[93px] w-[82px] items-center justify-center">
        <div className="rotate-4">
          <div className="relative h-[88px] w-[76px] overflow-hidden rounded-2xl bg-tile-blush">
            <Image
              src="/figma/photos/bookshelf.png"
              alt=""
              width={300}
              height={300}
              className="h-full w-full object-contain p-2"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
