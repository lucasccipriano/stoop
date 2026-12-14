"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { analysePhotos } from "@/lib/boxie-analyse";
import { applyPhotoAnalysis } from "@/lib/photo-analysis";
import {
  saveUserListing,
  swapListingPhotosToRemote,
} from "@/lib/user-listings";
import { saveListingToSupabase } from "@/lib/listings-db";
import { resolvePlaceName } from "@/lib/reverse-geocode";
import { newId } from "@/lib/id";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { conditionLabel, weekdayShort } from "@/lib/i18n";
import { fetchNearbyUsers, type NearbyUser } from "@/lib/nearby-users";
import ActionTray from "@/components/sell/ActionTray";
import PhotoAttachCard from "@/components/sell/PhotoAttachCard";
import TypingMessage from "@/components/chat/TypingMessage";
import {
  ArrowLeftIcon,
  BoxieMark,
  CameraIcon,
  CheckIcon,
  HomeIcon,
  XIcon,
} from "@/components/icons";
import {
  DEFAULT_DRAFT,
  pickupSummary,
  type SellDraft,
} from "@/lib/sell-draft";
import {
  CHARITY_SHOPS,
  CITY_COLLECTION_URL,
  categoryPlural,
  charityShopsNear,
  nextSunday,
  peekPendingDonatePhotos,
  recommendDestination,
  takePendingDonatePhotos,
  type CharityShop,
  type DonateDestination,
} from "@/lib/donate";
import type { Listing } from "@/data/listings";

// Leaflet needs the browser: the map loads client-only.
const PickupMap = dynamic(() => import("@/components/PickupMap"), {
  ssr: false,
});

// Nearby-users map (same Leaflet setup, zone dots per neighbour).
const NearbyUsersMap = dynamic(
  () => import("@/components/NearbyUsersMap"),
  { ssr: false },
);

/**
 * Donate flow (Figma "K · Doar", section 114:11802 — "5. Doar").
 * K1 chat + photos (same analysis as the sell flow C) → K2 Boxie
 * recommends where it should go (neighbour / charity shop / city
 * collection, the last option because in Lisbon everything the
 * municipal collection picks up is destroyed) → K3 preview and
 * free publish, K4 institutions on the map, K5 arranging with the
 * institution, K6 municipal collection info, K7 done.
 *
 * The "give" entry (Boxie picker "Give something away", typed
 * give intents) attaches the photos in the Boxie chat first
 * (Lucas, 2026-12-10) and lands here with them — starting at
 * the destination step (analysing) instead of the K1 chat. A
 * direct visit still starts at K1 as before.
 *
 * Same text transitions and components as the sell flow (Lucas,
 * 2026-12-10): Boxie's messages type word by word
 * (TypingMessage) and the options fade in after the message
 * finishes; the K1 attach is the shared PhotoAttachCard; the
 * later steps fade their content in on entry. A message that
 * already finished typing renders as plain text, so going back
 * to a step does not re-type it (same as SellReview's played
 * steps).
 */
type Stage =
  | "chat"
  | "analysing"
  | "destination"
  | "neighbours"
  | "preview"
  | "institutions"
  | "arrange"
  | "city"
  | "done";

const MAX_PHOTOS = 5;
const DEFAULT_PHOTO = "/listings/sage-sideboard.jpg";

const CATEGORY_TO_LISTING: Record<string, string> = {
  Sideboards: "Storage",
  Desks: "Desks",
  Beds: "Beds",
  Armchairs: "Armchair",
  Tables: "Tables",
  Chairs: "Chairs",
  Storage: "Storage",
  Lighting: "Lighting",
};

type Msg = { id: string; role: "user" | "boxie"; text: string };

/** Next 3 days × morning/afternoon, for the K5 "WHEN?" chips. */
function daySlotOptions(lang: "en" | "pt"): Array<{
  key: string;
  label: string;
  date: Date;
  slot: "morning" | "afternoon";
}> {
  const out: Array<{ key: string; label: string; date: Date; slot: "morning" | "afternoon" }> = [];
  const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  for (let i = 1; i <= 3; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    for (const slot of ["morning", "afternoon"] as const) {
      out.push({
        key: `${d.toISOString().slice(0, 10)}-${slot}`,
        label: `${weekdayShort(weekdays[d.getDay()], lang)} ${d.getDate()} · ${slot === "morning" ? (lang === "pt" ? "de manhã" : "morning") : (lang === "pt" ? "à tarde" : "afternoon")}`,
        date: d,
        slot,
      });
    }
  }
  return out;
}

export default function DoarPage() {
  const { t, lang } = useLanguage();
  const { user, profile } = useAuth();
  const router = useRouter();

  // Photos attached in the Boxie chat (Lucas, 2026-12-10):
  // arriving with them skips the K1 chat — that screen is
  // disregarded — and starts at the destination step, via
  // analysing. A direct visit (no handoff) starts at K1 as
  // before. The handoff is consumed once, on mount.
  const [photos, setPhotos] = useState<string[]>(() => peekPendingDonatePhotos() ?? []);
  const [stage, setStage] = useState<Stage>(() =>
    peekPendingDonatePhotos()?.length ? "analysing" : "chat",
  );
  useEffect(() => {
    takePendingDonatePhotos();
  }, []);
  const [draft, setDraft] = useState<SellDraft>(DEFAULT_DRAFT);
  const [destination, setDestination] = useState<DonateDestination | null>(null);
  const [institution, setInstitution] = useState<CharityShop | null>(null);
  const [how, setHow] = useState<"dropoff" | "pickup" | null>(null);
  const [daySlot, setDaySlot] = useState<string | null>(null);

  // K1 chat, pre-seeded as drawn (greeting, "Give something away",
  // Boxie asking for photos). Typing in the composer appends to it;
  // Boxie always answers with the photos prompt — the flow wants
  // photos before anything else.
  const idRef = useRef(0);
  const nextId = () => `m${++idRef.current}`;
  // The K1 chat starts straight at the give intent — no generic
  // greeting. The "Hi! What would you like to do today?" opener
  // belongs to the Boxie welcome; here (and when coming back
  // from the destination step) it was a stray message (Lucas,
  // 2026-12-10).
  const [messages, setMessages] = useState<Msg[]>([
    { id: "m2", role: "user", text: t("boxie.give") },
    { id: "m3", role: "boxie", text: t("donate.askPhotos") },
  ]);

  // Sell-flow staging (Lucas, 2026-12-10): Boxie's messages type
  // once (TypingMessage) and the options fade in after. Played
  // message ids / recommendation texts are kept so going back to
  // a step does not re-type them (same as SellReview's played
  // steps). `chatReady` is sticky — once the K1 attach and tray
  // have appeared they stay, even while a new reply types.
  const [chatPlayed, setChatPlayed] = useState<Set<string>>(new Set());
  const [chatReady, setChatReady] = useState(false);
  const [destPlayed, setDestPlayed] = useState<Set<string>>(new Set());

  // Real place (same as the sell flow): from the coordinates saved
  // in /localizacao, resolved to "Neighbourhood, City".
  const [placeName, setPlaceName] = useState<string | null>(null);
  useEffect(() => {
    if (profile?.latitude == null || profile?.longitude == null) return;
    let cancelled = false;
    resolvePlaceName(profile.latitude, profile.longitude).then((name) => {
      if (!cancelled) setPlaceName(name);
    });
    return () => {
      cancelled = true;
    };
  }, [profile?.latitude, profile?.longitude]);
  const place = placeName ?? "Estrela, Lisbon";
  const neighbourhood = place.split(",")[0].trim() || "Estrela";

  // Nearby users, from the privacy-safe profiles_nearby view
  // (Lucas, 2026-12-10): zone only, never the exact spot.
  // undefined = not loaded yet, null = the view is not set up
  // yet (SQL not run) — the flow keeps working without the
  // list. Zone names resolve from the rounded zone point
  // (cached by the place-name cache).
  const hasCoords =
    profile?.latitude != null && profile?.longitude != null;
  const [nearbyUsers, setNearbyUsers] = useState<
    NearbyUser[] | null | undefined
  >(undefined);
  const nearbyLoading = hasCoords && nearbyUsers === undefined;
  const [zoneNames, setZoneNames] = useState<Record<string, string>>({});
  useEffect(() => {
    if (profile?.latitude == null || profile?.longitude == null) return;
    let cancelled = false;
    fetchNearbyUsers(profile.latitude, profile.longitude, user?.id ?? null).then(
      (users) => {
        if (cancelled) return;
        setNearbyUsers(users);
        if (users) {
          for (const u of users) {
            resolvePlaceName(u.zoneLat, u.zoneLng).then((name) => {
              if (!cancelled && name) {
                setZoneNames((prev) => ({ ...prev, [u.id]: name }));
              }
            });
          }
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [profile?.latitude, profile?.longitude, user?.id]);

  const sellerName =
    profile?.full_name ?? profile?.username ?? user?.email ?? "You";
  const sellerSinceYear = profile?.created_at
    ? new Date(profile.created_at).getFullYear().toString()
    : "2026";

  // Photos: camera (getUserMedia, Figma comment "Aqui abre a camera
  // do celular") with gallery fallback, downscaled to 1200px JPEG —
  // same pattern as the sell photos step.
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const cameraFileRef = useRef<HTMLInputElement | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  function stopCamera() {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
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
   * 2026-12-12). */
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
      setPhotos((prev) => [...prev, url]);
    }
    stopCamera();
  }

  function sendChat(text: string) {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [
      ...prev,
      { id: nextId(), role: "user", text: clean },
      { id: nextId(), role: "boxie", text: t("donate.askPhotos") },
    ]);
  }

  const photoCount =
    photos.length === 0
      ? t("photos.none")
      : photos.length === 1
        ? t("photos.one")
        : t("photos.many", { count: photos.length });

  // Analysing (same as the sell flow C, with the same 10s cap):
  // the analysis reads the photos, the review opens on the example
  // draft when it fails, and publishing never blocks on the model.
  // The ref guard stops React's dev double-effect from analysing
  // the same photos twice.
  const analysedKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (stage !== "analysing") return;
    const key = photos.map((p) => p.slice(-24)).join("|");
    if (analysedKeyRef.current === key) return;
    analysedKeyRef.current = key;
    const controller = new AbortController();
    // 10s cap (Lucas, 2026-12-10): if the analysis has not worked
    // within 10 seconds, stop waiting and show the draft instead.
    const giveUpTimer = window.setTimeout(() => {
      controller.abort();
    }, 10_000);
    void analysePhotos(
      photos,
      "I want to give this item away for free",
      controller.signal,
      user?.id ?? null,
    ).then(async ({ analysis, notFurniture: noFurniture }) => {
      if (noFurniture) {
        // No furniture in the photos (Lucas, 2026-12-10): say
        // so in the chat and go back to attach another photo —
        // never the example draft of a sideboard they do not have.
        window.clearTimeout(giveUpTimer);
        analysedKeyRef.current = null;
        setMessages((prev) => [
          ...prev,
          { id: nextId(), role: "boxie", text: t("photos.notFurniture") },
        ]);
        setStage("chat");
        return;
      }
      if (analysis) setDraft((d) => applyPhotoAnalysis(d, analysis));
      setStage("destination");
      window.clearTimeout(giveUpTimer);
    });
    return () => {
      window.clearTimeout(giveUpTimer);
      controller.abort();
    };
  }, [stage, photos, t, user?.id]);

  const recommendation = recommendDestination(draft);
  const itemsWord = categoryPlural(draft.category, lang);
  const recText =
    recommendation.recommended === "neighbour"
      ? t("donate.recNeighbour", {
          count: recommendation.nearbyLooking,
          items: itemsWord,
        })
      : recommendation.recommended === "charity"
        ? t("donate.recCharity", {
            condition: conditionLabel(draft.condition, lang).toLowerCase(),
          })
        : t("donate.recCity");
  const selectedDestination = destination ?? recommendation.recommended;

  const sun = nextSunday();
  const goneBy = `${weekdayShort(
    ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][sun.getDay()],
    lang,
  )} ${sun.getDate()}`;

  function publishFree() {
    // One id for both copies, so the catalogue merge dedupes them.
    // A donation publishes as Free (€0) — the catalogue already
    // renders €0 as "Free".
    const listing: Listing = {
      id: newId(),
      title: draft.title,
      priceCents: 0,
      minPriceCents: 0,
      category: CATEGORY_TO_LISTING[draft.category] ?? "Storage",
      condition: draft.condition,
      location: place,
      neighbourhood,
      latitude: profile?.latitude ?? undefined,
      longitude: profile?.longitude ?? undefined,
      distanceM: 0,
      status: "Available",
      seller: sellerName,
      sellerSince: sellerSinceYear,
      createdAt: new Date().toISOString().slice(0, 10),
      description: draft.description,
      image: photos[0] ?? DEFAULT_PHOTO,
      photos,
      imageAlt: draft.title,
      tile: "#BFE0D6",
      brand: draft.brand || undefined,
      material: draft.material || undefined,
      weightKg: draft.weightKg > 0 ? draft.weightKg : undefined,
      dimensions:
        draft.heightCm > 0 && draft.widthCm > 0 && draft.depthCm > 0
          ? `${draft.heightCm} × ${draft.widthCm} × ${draft.depthCm} cm`
          : undefined,
      pickup: pickupSummary(draft),
    };
    saveUserListing(listing, user?.id ?? null);
    if (!user) {
      console.log("[listings] guest publish — local only, log in to sync");
    } else {
      void saveListingToSupabase({
        userId: user.id,
        listingId: listing.id,
        draft,
        photos,
        location: place,
        neighbourhood,
        latitude: profile?.latitude ?? null,
        longitude: profile?.longitude ?? null,
        sellerName,
        sellerSince: sellerSinceYear,
      }).then((urls) => {
        if (urls) swapListingPhotosToRemote(user.id, listing.id, urls);
      });
    }
    setStage("done");
  }

  const heroPhoto = photos[0] ?? DEFAULT_PHOTO;
  const daySlots = daySlotOptions(lang);

  // The last Boxie message is the one that types (K1 staging,
  // same as SellChat: only the newest reply types, the earlier
  // ones already finished and render as plain text).
  const lastBoxieId = [...messages]
    .reverse()
    .find((m) => m.role === "boxie")?.id;

  function goBack() {
    if (window.history.length > 1) router.back();
    else router.push("/");
  }

  const topBar = (title: string, onBack: () => void, sub?: string) => (
    <div className="glass-regular glass-bar sticky top-0 z-30 -mx-4 flex items-center gap-2 px-4 py-1.5">
      <button
        type="button"
        onClick={onBack}
        aria-label={t("boxie.close")}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink hover:bg-line-subtle"
      >
        <ArrowLeftIcon className="h-5 w-5" />
      </button>
      <div className="flex-1 text-center">
        <p className="text-headline font-semibold text-ink">{title}</p>
        {sub && (
          <p className="text-subheadline text-ink-tertiary">
            {sub}
          </p>
        )}
      </div>
      <span className="w-11 shrink-0" aria-hidden="true" />
    </div>
  );

  const overline = "text-headline font-semibold text-ink";
  const primaryBtn =
    "bg-ink transition-colors hover:bg-ink/90 flex h-[50px] w-full items-center justify-center rounded-full px-5 text-body font-semibold text-white disabled:opacity-40";

  return (
    <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-[560px] flex-col px-4">
      {stage === "chat" && (
        <>
          {topBar(t("boxie.give"), goBack)}
          <div className="flex flex-col gap-4 pb-40 pt-8" aria-live="polite">
            {messages.map((m) =>
              m.role === "user" ? (
                <p
                  key={m.id}
                  className="ml-auto max-w-[280px] rounded-[20px] rounded-br-[4px] bg-surface px-4 py-2 text-sm leading-5 text-ink"
                >
                  {m.text}
                </p>
              ) : (
                <div key={m.id} className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center">
                    <BoxieMark size={15} />
                  </span>
                  {m.id === lastBoxieId && !chatPlayed.has(m.id) ? (
                    <TypingMessage
                      text={m.text}
                      className="max-w-[280px] text-base font-medium leading-[22px] text-ink"
                      onDone={() => {
                        setChatPlayed((prev) => new Set(prev).add(m.id));
                        setChatReady(true);
                      }}
                    />
                  ) : (
                    <p className="max-w-[280px] text-base font-medium leading-[22px] text-ink">
                      {m.text}
                    </p>
                  )}
                </div>
              ),
            )}
            {/* The attach is the shared PhotoAttachCard (same as
                the sell flow) — it fades in once Boxie's message
                has finished typing, like the sell photos step. */}
            {chatReady && (
              <>
                <PhotoAttachCard
                  photos={photos}
                  onPhotosChange={setPhotos}
                  onTakePhoto={openCamera}
                  fileRef={fileRef}
                  cameraFileRef={cameraFileRef}
                  maxPhotos={MAX_PHOTOS}
                />
                {cameraError && (
                  <p role="alert" className="text-sm font-medium text-red-800">
                    {cameraError}
                  </p>
                )}
              </>
            )}
          </div>
          {chatReady && (
            <ActionTray
              summary={photoCount}
              onContinue={() => setStage("analysing")}
              continueDisabled={photos.length < 2}
              onComposerSend={sendChat}
              onTakePhoto={handleTakePhoto}
              onAddFromGallery={() => fileRef.current?.click()}
            />
          )}
          {cameraOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={t("photos.take")}
              className="fixed inset-0 z-50 flex flex-col bg-white"
            >
              <div className="flex items-center justify-between px-4 py-3">
                <button
                  type="button"
                  onClick={stopCamera}
                  aria-label={t("photos.closeCamera")}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink"
                >
                  <XIcon className="h-5 w-5" />
                </button>
                <span className="w-11" aria-hidden="true" />
              </div>
              <video
                ref={videoRef}
                playsInline
                muted
                className="min-h-0 w-full flex-1 object-cover"
              />
              <div className="flex items-center justify-center py-6">
                <button
                  type="button"
                  onClick={capturePhoto}
                  disabled={cameraStarting}
                  aria-label={t("photos.take")}
                  className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-ink bg-white disabled:opacity-40"
                >
                  <CameraIcon className="h-7 w-7 text-ink" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {stage === "analysing" && (
        <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-6 px-6 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroPhoto}
            alt={draft.title}
            className="h-[134px] w-[134px] rounded-full object-cover"
          />
          <div>
            <h1 className="text-title-1 font-semibold text-ink">
              {t("sell.analyzing")}
            </h1>
            <p className="mt-2 text-sm leading-5 text-ink-secondary">
              {t("sell.analyzingSub")}
            </p>
          </div>
        </div>
      )}

      {stage === "destination" && (
        <>
          {topBar(t("boxie.give"), () => setStage("chat"))}
          <div className="flex flex-col gap-4 pb-32 pt-8">
            <div className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center">
                <BoxieMark size={15} />
              </span>
              {destPlayed.has(recText) ? (
                <p className="max-w-[280px] text-base font-medium leading-[22px] text-ink">
                  {recText}
                </p>
              ) : (
                <TypingMessage
                  text={recText}
                  className="max-w-[280px] text-base font-medium leading-[22px] text-ink"
                  onDone={() =>
                    setDestPlayed((prev) => new Set(prev).add(recText))
                  }
                />
              )}
            </div>
            {/* The options fade in once Boxie's recommendation has
                finished typing (same staging as the sell review). */}
            {destPlayed.has(recText) && (
              <div className="fade-in flex flex-col gap-4">
                <p className={overline}>{t("donate.whereGo")}</p>
                <div className="flex flex-col gap-2">
                  {(
                    [
                      {
                        id: "neighbour" as DonateDestination,
                        title: t("donate.neighbour"),
                        sub:
                          nearbyUsers && nearbyUsers.length > 0
                            ? t("donate.neighbourSubCount", {
                                count: nearbyUsers.length,
                              })
                            : t("donate.neighbourSub"),
                      },
                      {
                        id: "charity" as DonateDestination,
                        title: t("donate.charity"),
                        sub: t("donate.charitySub", { count: CHARITY_SHOPS.length }),
                      },
                      {
                        id: "city" as DonateDestination,
                        title: t("donate.city"),
                        sub: t("donate.citySub"),
                      },
                    ] as const
                  ).map((d) => {
                    const selected = selectedDestination === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setDestination(d.id)}
                        aria-pressed={selected}
                        className={`flex items-center gap-3 rounded-[20px] border p-4 text-left ${
                          selected
                            ? "border-ink bg-white"
                            : "border-line-subtle bg-surface"
                        }`}
                      >
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-tile-sage">
                          <HomeIcon className="h-6 w-6 text-ink" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-base font-medium leading-[22px] text-ink">
                            {d.title}
                          </span>
                          <span className="block text-[13px] leading-[18px] text-ink-secondary">
                            {d.sub}
                          </span>
                        </span>
                        {selected && (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-white">
                            <CheckIcon className="h-4 w-4" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          {destPlayed.has(recText) && (
            <div className="fade-in fixed inset-x-0 bottom-0 z-40">
              <div className="mx-auto max-w-[560px] px-4 pb-7 pt-2">
                <button
                  type="button"
                  className={primaryBtn}
                  onClick={() =>
                    setStage(
                      selectedDestination === "neighbour"
                        ? "neighbours"
                        : selectedDestination === "charity"
                          ? "institutions"
                          : "city",
                    )
                  }
                >
                  {t("tray.continue")}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {stage === "neighbours" && (
        <>
          {topBar(t("donate.neighboursTitle"), () => setStage("destination"))}
          <div className="fade-in flex flex-col gap-4 pb-32 pt-8">
            <p className="text-sm leading-5 text-ink-secondary">
              {t("donate.neighboursSub")}
            </p>
            {profile?.latitude == null || profile?.longitude == null ? (
              <div className="flex flex-col gap-3">
                <p className="text-sm leading-5 text-ink">
                  {t("donate.neighboursNoLocation")}
                </p>
                <Link
                  href="/localizacao?returnTo=%2Fdoar"
                  className="bg-ink transition-colors hover:bg-ink/90 flex h-[50px] items-center justify-center rounded-full px-5 text-body font-semibold text-white"
                >
                  {t("donate.setLocation")}
                </Link>
              </div>
            ) : nearbyLoading ? (
              <p className="text-sm leading-5 text-ink-secondary">
                {t("donate.neighboursLoading")}
              </p>
            ) : nearbyUsers == null ? (
              <p className="text-sm leading-5 text-ink-secondary">
                {t("donate.neighboursUnavailable")}
              </p>
            ) : nearbyUsers.length === 0 ? (
              <div className="flex flex-col gap-2">
                <p className="text-base font-medium leading-[22px] text-ink">
                  {t("donate.neighboursNone")}
                </p>
                <p className="text-sm leading-5 text-ink-secondary">
                  {t("donate.neighboursNoneSub")}
                </p>
              </div>
            ) : (
              <>
                <div className="relative z-0">
                  <NearbyUsersMap
                    latitude={profile.latitude}
                    longitude={profile.longitude}
                    users={nearbyUsers}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  {nearbyUsers.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center gap-3 rounded-[20px] border border-line-subtle bg-surface p-4"
                    >
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-tile-sage text-base font-semibold text-ink">
                        {(u.name || "?").slice(0, 1).toUpperCase()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-base font-medium leading-[22px] text-ink">
                          {u.name || "—"}
                        </span>
                        <span className="block text-[13px] leading-[18px] text-ink-secondary">
                          {zoneNames[u.id]
                            ? `${zoneNames[u.id]} · ${u.distanceKm.toFixed(1)} km`
                            : `${u.distanceKm.toFixed(1)} km`}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="fixed inset-x-0 bottom-0 z-40">
            <div className="mx-auto max-w-[560px] px-4 pb-7 pt-2">
              <button
                type="button"
                className={primaryBtn}
                onClick={() => setStage("preview")}
              >
                {t("tray.continue")}
              </button>
            </div>
          </div>
        </>
      )}

      {stage === "preview" && (
        <>
          {topBar(t("preview.title"), () =>
            setStage(
              selectedDestination === "neighbour"
                ? "neighbours"
                : "destination",
            ),
          )}
          <div className="fade-in flex flex-col gap-4 pb-32 pt-8">
            <p className={overline}>{t("donate.howSee")}</p>
            <Image
              src={heroPhoto}
              alt={draft.title}
              width={1200}
              height={900}
              unoptimized={heroPhoto.startsWith("data:")}
              className="h-[220px] w-full rounded-[28px] object-cover"
            />
            <h1 className="text-title-2 font-semibold text-ink">
              {draft.title} · {t("donate.free")}
            </h1>
            <div className="flex flex-wrap gap-2">
              <span className="flex h-9 items-center rounded-full border border-line bg-white px-3 text-[13px] font-medium leading-[18px] text-ink">
                {conditionLabel(draft.condition, lang)}
              </span>
              <span className="flex h-9 items-center rounded-full border border-line bg-white px-3 text-[13px] font-medium leading-[18px] text-ink">
                {neighbourhood} · ~1 km
              </span>
              <span className="flex h-9 items-center rounded-full border border-line bg-white px-3 text-[13px] font-medium leading-[18px] text-ink">
                {t("preview.goneBy", { date: goneBy })}
              </span>
            </div>
          </div>
          <div className="fixed inset-x-0 bottom-0 z-40">
            <div className="mx-auto max-w-[560px] px-4 pb-7 pt-2">
              <button type="button" className={primaryBtn} onClick={publishFree}>
                {t("donate.publishFree")}
              </button>
            </div>
          </div>
        </>
      )}

      {stage === "institutions" && (
        <>
          {topBar(t("donate.charityShops"), () => setStage("destination"))}
          <div className="fade-in flex flex-col gap-3 pb-32 pt-8">
            <div className="relative z-0 h-[240px] w-full overflow-hidden rounded-[28px]">
              {profile?.latitude != null && profile?.longitude != null ? (
                <PickupMap
                  latitude={profile.latitude}
                  longitude={profile.longitude}
                />
              ) : (
                <Image
                  src={heroPhoto}
                  alt={draft.title}
                  width={1200}
                  height={900}
                  unoptimized={heroPhoto.startsWith("data:")}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            {charityShopsNear(profile?.latitude, profile?.longitude).map((shop) => (
              <button
                key={shop.id}
                type="button"
                onClick={() => {
                  setInstitution(shop);
                  setStage("arrange");
                }}
                className="flex items-center gap-3 rounded-[20px] bg-surface p-3 text-left hover:bg-line-subtle"
              >
                <span className="h-14 w-14 shrink-0 rounded-2xl bg-tile-sky" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium leading-5 text-ink">
                    {shop.name}
                  </span>
                  <span className="block text-[13px] leading-[18px] text-ink-secondary">
                    {shop.distanceKm.toFixed(1)} km ·{" "}
                    {shop.noteKey === "donate.shopPickup"
                      ? t("donate.shopPickup", { items: itemsWord })
                      : t("donate.shopDropoff")}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {stage === "arrange" && institution && (
        <>
          {topBar(institution.name, () => setStage("institutions"))}
          <div className="fade-in flex flex-col gap-4 pb-32 pt-8">
            <h1 className="text-title-1 font-semibold text-ink">
              {t("donate.howGetThere")}
            </h1>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "dropoff" as const, label: t("donate.dropOff") },
                  { id: "pickup" as const, label: t("donate.pickUp") },
                ] as const
              ).map((o) => {
                const selected = how === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setHow(o.id)}
                    aria-pressed={selected}
                    className={`flex h-9 items-center rounded-full border px-3 text-[13px] font-medium leading-[18px] ${
                      selected
                        ? "border-[#c4552e] bg-[#eed3bb] text-ink"
                        : "border-line bg-surface text-ink"
                    }`}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
            <p className={overline}>{t("donate.when")}</p>
            <div className="flex flex-wrap gap-2">
              {daySlots.map((o) => {
                const selected = daySlot === o.key;
                return (
                  <button
                    key={o.key}
                    type="button"
                    onClick={() => setDaySlot(o.key)}
                    aria-pressed={selected}
                    className={`flex h-9 items-center rounded-full border px-3 text-[13px] font-medium leading-[18px] ${
                      selected
                        ? "border-[#c4552e] bg-[#eed3bb] text-ink"
                        : "border-line bg-surface text-ink"
                    }`}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-3 rounded-[24px] bg-info-bg p-4">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2f6fb2] text-[13px] font-semibold text-white">
                i
              </span>
              <div>
                <p className="text-[15px] font-semibold leading-5 text-ink">
                  {t("donate.confirmMsg")}
                </p>
                <p className="mt-0.5 text-sm leading-5 text-ink-secondary">
                  {t("donate.confirmSub")}
                </p>
              </div>
            </div>
          </div>
          <div className="fixed inset-x-0 bottom-0 z-40">
            <div className="mx-auto max-w-[560px] px-4 pb-7 pt-2">
              <button
                type="button"
                className={primaryBtn}
                disabled={how == null || daySlot == null}
                onClick={() => setStage("done")}
              >
                {t("donate.sendRequest")}
              </button>
            </div>
          </div>
        </>
      )}

      {stage === "city" && (
        <>
          {topBar(t("donate.cityCollection"), () => setStage("destination"))}
          <div className="fade-in flex flex-col gap-4 pb-40 pt-8">
            <h1 className="text-title-1 font-semibold text-ink">
              {t("donate.cityTitle")}
            </h1>
            <p className="text-base leading-[22px] text-ink-secondary">
              {t("donate.cityBody")}
            </p>
            <div className="flex gap-3 rounded-[24px] bg-[#f6ebc8] p-4">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8a6d1b] text-[13px] font-semibold text-white">
                !
              </span>
              <div>
                <p className="text-[15px] font-semibold leading-5 text-ink">
                  {t("donate.cityWarnTitle")}
                </p>
                <p className="mt-0.5 text-sm leading-5 text-ink-secondary">
                  {t("donate.cityWarnBody", {
                    count: recommendation.nearbyLooking,
                    items: itemsWord,
                  })}
                </p>
              </div>
            </div>
          </div>
          <div className="fixed inset-x-0 bottom-0 z-40">
            <div className="mx-auto flex max-w-[560px] flex-col gap-2 px-4 pb-7 pt-2">
              <button
                type="button"
                className={primaryBtn}
                onClick={() => {
                  window.open(CITY_COLLECTION_URL, "_blank", "noopener");
                  setStage("done");
                }}
              >
                {t("donate.bookCity")}
              </button>
              <button
                type="button"
                onClick={() => setStage("destination")}
                className="glass-regular flex h-[50px] w-full items-center justify-center rounded-full px-5 text-body font-semibold text-ink"
              >
                {t("donate.giveInstead")}
              </button>
            </div>
          </div>
        </>
      )}

      {stage === "done" && (
        <>
          {/* Celebration (same Live-card pattern as the sell flow):
              confetti + furniture around the polaroid card.
              No top bar in Figma K7. */}
          <div className="fade-in relative mx-auto mt-7 h-[320px] w-[340px] max-w-full shrink-0">
            {(
              [
                ["confetti-1", 50, 20, 8],
                ["confetti-2", 255, 20, 6],
                ["confetti-3", 20, 170, 7],
                ["confetti-4", 300, 160, 8],
                ["confetti-5", 260, 300, 6],
                ["confetti-6", 90, 305, 7],
              ] as const
            ).map(([name, left, top, size]) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={name}
                src={`/figma/live/${name}.svg`}
                alt=""
                aria-hidden="true"
                className="absolute"
                style={{ left: `${left}px`, top: `${top}px`, width: `${size}px`, height: `${size}px` }}
              />
            ))}
            {(
              [
                ["lamp", 18, 33.88, 49.7, 0, 6],
                ["armchair", 258.39, 40, 58.19, 1.5, 7],
                ["shell-chair", 5.82, 250, 43.96, 3, 5.5],
                ["tulip-chair", 280, 252.01, 53.29, 4.5, 6.5],
              ] as const
            ).map(([name, left, top, size, delay, duration]) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={name}
                src={`/figma/live/${name}.svg`}
                alt=""
                aria-hidden="true"
                className="float-soft absolute"
                style={{
                  left: `${left}px`,
                  top: `${top}px`,
                  width: `${size}px`,
                  height: `${size}px`,
                  animationDelay: `${delay}s`,
                  animationDuration: `${duration}s`,
                }}
              />
            ))}
            <div className="absolute left-[44.1px] top-10 flex h-[242.79px] w-[235.37px] items-center justify-center">
              <div className="rotate-4">
                <div className="flex w-[220px] flex-col gap-2 rounded-[28px] bg-tile-blush px-2 pb-3 pt-2 shadow-[0_16px_20px_rgba(42,33,27,0.16)]">
                  <div className="relative h-[180px] w-full overflow-hidden rounded-2xl">
                    <Image
                      src={heroPhoto}
                      alt={draft.title}
                      width={600}
                      height={490}
                      unoptimized={heroPhoto.startsWith("data:")}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between px-1">
                    <p className="text-[13px] font-medium leading-[18px] text-ink">
                      {draft.title.split(",")[0]}
                    </p>
                    <p className="text-[15px] font-semibold leading-5 text-ink">
                      {t("donate.free")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="fade-in mt-5 flex flex-col gap-2.5 px-5 text-center">
            <h1 className="text-title-1 font-semibold text-ink">
              {t("donate.doneTitle")}
            </h1>
            <p className="text-[15px] leading-[22px] text-ink-secondary">
              {t("donate.doneSub")}
            </p>
          </div>
          <div className="fade-in mt-auto flex gap-2 pb-7 pt-6">
            <Link
              href="/"
              className="bg-ink transition-colors hover:bg-ink/90 flex h-[50px] flex-1 items-center justify-center rounded-full px-5 text-body font-semibold text-white"
            >
              {t("preview.backHome")}
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
