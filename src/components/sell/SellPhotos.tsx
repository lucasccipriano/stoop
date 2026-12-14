"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon, BoxieMark, HeartIcon, SearchIcon, XIcon } from "@/components/icons";
import { useLanguage } from "@/context/LanguageContext";
import ActionTray from "@/components/sell/ActionTray";
import PhotoAttachCard from "@/components/sell/PhotoAttachCard";
import TypingMessage from "@/components/chat/TypingMessage";

/**
 * Photos step (5a Take a photo or gallery 85:11144, 6a Camera 86:11358,
 * 8a Error 87:12580).
 *
 * Figma 5a ends with the floating composer (with Send), not a Continue
 * button — and that was the bug Lucas hit: the composer only sends
 * when there is typed text, so tapping Send after uploading a photo
 * did nothing. Per his request the step now uses the Figma "Action
 * tray" (93:7345) instead: the uploaded-photo count + a Continue
 * button above the composer, the same tray the pickup steps use
 * (15a). Continue stays disabled until 2 photos are uploaded
 * (Lucas, 2026-12-10); the composer's Send is a chat now — a
 * sell-related message replays the intro like a page refresh,
 * anything else gets the can't-help reply + the find/give options
 * — and no longer advances the flow. "Take photos" opens the
 * phone camera with getUserMedia (Figma comment: "Aqui abre a
 * camera do celular"); when there is no camera, or the user
 * denies access, the gallery upload is the fallback. The camera's
 * Next also needs 2 photos. Advancing with no photos ("Fill in
 * the details yourself") is the quiet link under the tip, since
 * the 8a error card that held it can no longer be reached now
 * that Continue is disabled until 2 photos. Editing a published
 * listing (Lucas, 2026-12-11) is the exception: the listing
 * already has a photo, so Continue needs only 1, and the manual
 * links are hidden — they would blank the prefilled fields.
 *
 * Direct entry (?entry=sell, picker "Sell something") skips the chat,
 * so no chat history is shown — the user never typed an intent.
 */
const MAX_PHOTOS = 5;

/**
 * The tray composer's Send is a chat, not a Continue button: a
 * sell-related message replays the intro (like a page refresh);
 * anything else gets the can't-help reply + the two options
 * (find / give). Mirrors the sell-assistant classifier's
 * sell/find/give keywords (see /api/boxie/sell-assistant) —
 * find/give win first, so "quero encontrar uma mesa" is not
 * sell. Local keywords, not the route, so the reply is instant.
 */
const FIND_GIVE_RE =
  /\b(encontrar|procura|procurar|procuro|achar|oferecer|ofereco|dar|doar|find|search|looking for|give away|donate)\b/i;
const SELL_RE =
  /\b(vender|venda|vendo|an[uú]ncio|pre[cç]o|price|fotos?|photos?|c[aâ]mara|camera|galeria|gallery|publicar|publish|t[ií]tulo|title|descri[cç][aã]o|description|categoria|category|material|condi[cç][aã]o|condition|marca|brand|peso|weight|medida|dimens|recolha|pickup|levant|entrega|delivery|sof[aá]|sofa|mesa|desk|table|cadeira|chair|cama|bed|arm[aá]rio|m[oó]vel|movel|candeeiro|lamp|espelho|mirror|urg[eê]ncia|continua|continuar|avan[cç]ar|next|continue|manh[aã]|morning|tarde|afternoon|noite|evening|semana|week|hoje|today|amanh[aã]|tomorrow|segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo|monday|tuesday|wednesday|thursday|friday|saturday|sunday|euros?)\b/i;

function isSellRelated(text: string): boolean {
  if (FIND_GIVE_RE.test(text)) return false;
  return SELL_RE.test(text);
}

export default function SellPhotos({
  intent,
  photos,
  onPhotosChange,
  onContinue,
  onFillManually,
  showHistory = true,
  animateIntro = true,
  onIntroDone,
  notFurniture = false,
  onBack,
  isEdit = false,
}: {
  intent: string;
  photos: string[];
  onPhotosChange: (photos: string[]) => void;
  /** Photos ready (or filled in by hand): Boxie analyses them (7a). */
  onContinue: () => void;
  /** "Fill in the details yourself": skip photos, review the draft. */
  onFillManually: () => void;
  /** False on direct entry (?entry=sell): no intent was ever typed. */
  showHistory?: boolean;
  /** False when the step is revisited (e.g. back from review):
      the intro already played, so everything shows at once. */
  animateIntro?: boolean;
  /** Called once the intro has played (message typed, options shown). */
  onIntroDone?: () => void;
  /**
   * The model read the photos and found no furniture in any of
   * them (Lucas, 2026-12-10): Boxie says so above the attach
   * card, so the seller can try another photo. Cleared by the
   * parent as soon as the photos change.
   */
  notFurniture?: boolean;
  /**
   * Back to the Boxie chat (Lucas, 2026-12-10): set when the
   * flow was entered from the "Sell something" option — the
   * top-left is a back arrow to the chat instead of the close
   * to Home. Absent on every other entry.
   */
  onBack?: () => void;
  /**
   * Editing a published listing (Lucas, 2026-12-11): the
   * listing already has a photo, so Continue needs only 1
   * photo (not the sell flow's 2), and the "fill in the
   * details yourself" links are hidden — they would blank
   * the prefilled fields.
   */
  isEdit?: boolean;
}) {
  const { t } = useLanguage();
  const router = useRouter();
  // Staged intro (Lucas, 2026-12-10): coming from the chat,
  // Boxie's message types out first and only then do the photo
  // options appear — the card, the tip and the tray — with a
  // fade-in. No history (direct entry) means no intro.
  // `introArmed` is local (not the `animateIntro` prop) so a
  // sell-related composer message can re-arm it and replay the
  // intro like a page refresh.
  const [introArmed, setIntroArmed] = useState(animateIntro && showHistory);
  const [introKey, setIntroKey] = useState(0);
  const [showOptions, setShowOptions] = useState(!introArmed);
  // The tray composer is a chat thread under the history:
  // sell-related messages replay the intro; anything else gets
  // the can't-help reply + the two options (find / give).
  const [notes, setNotes] = useState<
    { id: string; role: "user" | "boxie"; text: string }[]
  >([]);
  const [offerOptions, setOfferOptions] = useState(false);
  const noteIdRef = useRef(0);
  const nextNoteId = () => `n${++noteIdRef.current}`;
  const [showError, setShowError] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraStarting, setCameraStarting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraFileRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Adding photos clears the 8a error (it says there are no
  // photos) — the attach card reads the files now, so this
  // wraps its change instead of the add itself.
  function handlePhotosChange(next: string[]) {
    if (next.length > 0) setShowError(false);
    onPhotosChange(next);
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOpen(false);
  }

  useEffect(() => stopCamera, []);

  async function openCamera() {
    setCameraError(null);
    setCameraStarting(true);
    setCameraOpen(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("unsupported");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setCameraError(t("photos.noCamera"));
      stopCamera();
      cameraFileRef.current?.click();
    } finally {
      setCameraStarting(false);
    }
  }

  /** The tray's camera button, under the same rule as the
   * attach card: the in-app camera where it can exist
   * (secure contexts), the phone's own camera — the capture
   * input inside the card — everywhere else (Lucas,
   * 2026-12-12: over the LAN/hotspot address the in-app
   * camera cannot open at all). */
  function handleTakePhoto() {
    if (typeof navigator.mediaDevices?.getUserMedia === "function") {
      void openCamera();
    } else {
      cameraFileRef.current?.click();
    }
  }

  function capturePhoto() {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;
    const max = 1200;
    const scale = Math.min(1, max / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL("image/jpeg", 0.82);
    if (photos.length < MAX_PHOTOS) {
      handlePhotosChange([...photos, url]);
    }
  }

  /** Continue (tray button) or composer Send: advance with photos, error with none. */
  function advance() {
    if (photos.length === 0) {
      setShowError(true);
      return;
    }
    onContinue();
  }

  /** The tray composer's Send: a chat, not a Continue. A
      sell-related message replays the intro like a page
      refresh; anything else gets the can't-help reply and,
      once it has typed, the two options (find / give). */
  function handleComposerSend(text: string) {
    const clean = text.trim();
    if (!clean) return;
    setOfferOptions(false);
    setNotes((prev) => [
      ...prev,
      { id: nextNoteId(), role: "user", text: clean },
    ]);
    if (isSellRelated(clean)) {
      setIntroArmed(true);
      setIntroKey((k) => k + 1);
      setShowOptions(false);
      return;
    }
    setNotes((prev) => [
      ...prev,
      { id: nextNoteId(), role: "boxie", text: t("photos.cantHelp") },
    ]);
  }

  const photoCount =
    photos.length === 0
      ? t("photos.none")
      : photos.length === 1
        ? t("photos.one")
        : t("photos.many", { count: photos.length });

  return (
    <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-[560px] flex-col px-4 pb-44">
      {/* Top bar (5a): "Sell an item" — sticky, so it stays on
          screen while the seller scrolls (Lucas, 2026-12-10).
          The top-left is a back arrow to the Boxie chat's main
          screen (Lucas, 2026-12-11) — never the close to Home. */}
      <div className="glass-regular glass-bar sticky top-0 z-30 -mx-4 flex items-center gap-2 px-4 py-1.5">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label={t("common.back")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink hover:bg-line-subtle"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
        ) : (
          <Link
            href="/"
            aria-label={t("sell.close")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink hover:bg-line-subtle"
          >
            <XIcon className="h-5 w-5" />
          </Link>
        )}
        <p className="flex-1 text-center text-headline font-semibold text-ink">
          {t("sell.title")}
        </p>
        <span className="w-11 shrink-0" aria-hidden="true" />
      </div>

      {/* Chat history carried over from 2a/3a/4a — Boxie's
          message types out on first arrival, then the photo
          options fade in (see onDone below). */}
      {showHistory && (
        <div className="flex flex-col gap-4 pt-3" aria-live="polite">
          <p className="ml-auto max-w-[280px] rounded-[20px] rounded-br-[4px] bg-surface px-4 py-2 text-sm leading-5 text-ink">
            {intent}
          </p>
          <div className="flex items-start gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center">
              <BoxieMark size={15} />
            </span>
            {introArmed ? (
              <TypingMessage
                key={introKey}
                text={t("sell.great")}
                className="max-w-[280px] text-base font-medium leading-[22px] text-ink"
                onDone={() => {
                  setShowOptions(true);
                  onIntroDone?.();
                }}
              />
            ) : (
              <p className="max-w-[280px] text-base font-medium leading-[22px] text-ink">
                {t("sell.great")}
              </p>
            )}
          </div>
        </div>
      )}

      {/* No furniture in the photos: Boxie says so here, above
          the attach card, so the seller can try another photo
          instead of reviewing the example draft. */}
      {notFurniture && (
        <div className="mt-4 flex items-start gap-3" aria-live="polite">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center">
            <BoxieMark size={15} />
          </span>
          <TypingMessage
            text={t("photos.notFurniture")}
            className="max-w-[280px] text-base font-medium leading-[22px] text-ink"
          />
        </div>
      )}

      {/* Composer thread: the seller's message + Boxie's reply,
          when the seller writes in the tray composer. */}
      {notes.length > 0 && (
        <div className="mt-4 flex flex-col gap-4" aria-live="polite">
          {notes.map((n) =>
            n.role === "user" ? (
              <p
                key={n.id}
                className="ml-auto max-w-[280px] rounded-[20px] rounded-br-[4px] bg-surface px-4 py-2 text-sm leading-5 text-ink"
              >
                {n.text}
              </p>
            ) : (
              <div key={n.id} className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center">
                  <BoxieMark size={15} />
                </span>
                <TypingMessage
                  text={n.text}
                  className="max-w-[280px] text-base font-medium leading-[22px] text-ink"
                  onDone={() => setOfferOptions(true)}
                />
              </div>
            ),
          )}
        </div>
      )}
      {/* The two options, once the can't-help reply has typed. */}
      {offerOptions && (
        <ul className="fade-in mt-4 flex flex-wrap gap-2">
          <li>
            <button
              type="button"
              onClick={() => router.push("/boxie")}
              className="flex h-9 items-center gap-2 rounded-full border border-line bg-white pl-1.5 pr-3 text-[13px] font-medium text-ink hover:border-ink hover:bg-surface"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-info-bg">
                <SearchIcon className="h-4 w-4 text-ink" />
              </span>
              {t("boxie.find")}
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => router.push("/boxie")}
              className="flex h-9 items-center gap-2 rounded-full border border-line bg-white pl-1.5 pr-3 text-[13px] font-medium text-ink hover:border-ink hover:bg-surface"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success-bg">
                <HeartIcon className="h-4 w-4 text-ink" />
              </span>
              {t("boxie.give")}
            </button>
          </li>
        </ul>
      )}

      {/* Error card (8a) — only when continuing with no photos */}
      {showError && (
        <div
          role="alert"
          className="mt-4 rounded-3xl border border-line bg-white p-4 shadow-sm"
        >
          <p className="flex items-center gap-2 text-footnote font-medium text-destructive">
            <span
              aria-hidden="true"
              className="flex h-5 w-5 items-center justify-center rounded-full bg-red-800 text-[11px] text-white"
            >
              ×
            </span>
            {t("photos.error")}
          </p>
          <p className="mt-2 text-[15px] font-semibold leading-5 text-ink">
            {t("photos.errorTitle")}
          </p>
          <p className="mt-1 text-sm leading-5 text-ink">
            {t("photos.errorBody")}
          </p>
          {!isEdit && (
            <button
              type="button"
              onClick={onFillManually}
              className="glass-regular mt-3 flex h-[50px] items-center rounded-full px-5 text-body font-semibold text-ink"
            >
              {t("photos.fillManually")}
            </button>
          )}
        </div>
      )}

      {/* Photo request card (5a) — appears with a fade-in once
          Boxie's message has finished typing. The shared
          PhotoAttachCard, also used by the give flow. */}
      {showOptions && (
        <PhotoAttachCard
          photos={photos}
          onPhotosChange={handlePhotosChange}
          onTakePhoto={openCamera}
          fileRef={fileRef}
          cameraFileRef={cameraFileRef}
          maxPhotos={MAX_PHOTOS}
          className="mt-4"
        />
      )}

      {showOptions && (
      <p className="fade-in mt-4 flex h-7 w-fit items-center justify-center self-center rounded-full bg-tile-butter px-3 text-[13px] leading-[18px] text-ink">
        {t("photos.tip")}
      </p>
      )}

      {/* "Fill in the details yourself" (8a) lived in the error
          card, which the disabled-until-2 Continue can no longer
          reach — so it gets its own quiet link here. Deliberate
          addition, flagged to Lucas: Figma draws it only in 8a.
          Hidden while editing: it would blank the prefilled
          fields (Lucas, 2026-12-11). */}
      {showOptions && !isEdit && (
        <button
          type="button"
          onClick={onFillManually}
          className="fade-in mt-4 self-center text-sm font-medium leading-5 text-ink-secondary underline"
        >
          {t("photos.fillManually")}
        </button>
      )}

      {/* Action tray (93:7345): photo count + Continue above the composer.
          Continue stays disabled until 2 photos are uploaded. */}
      {showOptions && (
      <ActionTray
        summary={photoCount}
        onContinue={advance}
        continueDisabled={photos.length < (isEdit ? 1 : 2)}
        onComposerSend={handleComposerSend}
        onTakePhoto={handleTakePhoto}
        onAddFromGallery={() => fileRef.current?.click()}
      />
      )}

      {/* Camera (6a) — white screen, like Figma */}
      {cameraOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("photos.take")}
          className="fixed inset-0 z-50 flex flex-col bg-white text-ink"
        >
          <div className="flex items-center gap-2 px-3 py-1.5">
            <button
              type="button"
              onClick={stopCamera}
              aria-label={t("photos.closeCamera")}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink hover:bg-line-subtle"
            >
              <XIcon className="h-5 w-5" />
            </button>
            <p className="flex-1 text-center text-[15px] font-semibold leading-5">
              {t("photos.take")}
            </p>
            <span className="w-11 shrink-0" aria-hidden="true" />
          </div>

          <div className="relative mx-4 mt-2 flex-1 overflow-hidden rounded-[28px] bg-black">
            {cameraError ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
                <p className="text-base leading-6">{cameraError}</p>
                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    fileRef.current?.click();
                  }}
                  className="bg-ink transition-colors hover:bg-ink/90 flex h-[50px] items-center justify-center rounded-full px-5 text-body font-semibold text-white"
                >
                  {t("photos.openGallery")}
                </button>
              </div>
            ) : (
              <video
                ref={videoRef}
                playsInline
                muted
                aria-label={t("photos.preview")}
                className="h-full w-full object-cover"
              />
            )}
          </div>

          <p className="mt-4 text-center text-sm leading-5 text-ink-secondary">
            {t("photos.angles")}
          </p>
          <div className="flex items-center justify-between px-6 pb-10 pt-4">
            <button
              type="button"
              onClick={() => {
                stopCamera();
                fileRef.current?.click();
              }}
              className="flex h-12 items-center justify-center px-2 text-sm font-semibold text-ink hover:underline"
            >
              {t("photos.gallery")}
            </button>
            <button
              type="button"
              onClick={capturePhoto}
              disabled={cameraStarting || Boolean(cameraError)}
              aria-label={t("photos.takePhoto")}
              className="h-[84px] w-[84px] rounded-full border-4 border-ink bg-ink/10 disabled:opacity-40"
            >
              <span className="sr-only">{t("photos.takePhoto")}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onContinue();
              }}
              disabled={photos.length < (isEdit ? 1 : 2)}
              className="bg-ink transition-colors hover:bg-ink/90 flex h-[50px] items-center justify-center rounded-full px-5 text-body font-semibold text-white disabled:opacity-40"
            >
              {t("photos.next")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
