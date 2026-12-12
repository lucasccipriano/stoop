import { getSupabase } from "@/lib/supabase";
import { formatPrice } from "@/lib/format";
import { sendBoxieMessage, sendMessage } from "@/lib/messages-db";
import type { Listing } from "@/data/listings";
import type { TranslationKey } from "@/lib/i18n";

/**
 * Offer check (Lucas, 2026-12-11): does an offer meet the
 * seller's floor? The minimum lives in listing_private, which
 * only the seller can read, so the buyer's client cannot check
 * it directly. The check runs in Supabase as
 * public.check_offer (SECURITY DEFINER) and returns only a
 * boolean — the buyer learns whether the offer was accepted,
 * never what the floor is. Any failure (function not run yet,
 * listing not in Supabase, network) returns false, so the
 * offer is treated as "sent to the seller" and never falsely
 * claimed as accepted. Never throws.
 */
export async function checkOffer(
  listingId: string,
  offerCents: number,
): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  try {
    const { data, error } = await supabase.rpc("check_offer", {
      p_listing_id: listingId,
      p_offer_cents: offerCents,
    });
    if (error || typeof data !== "boolean") return false;
    return data;
  } catch {
    return false;
  }
}

/**
 * A preset offer (10% / 20% off the asking price), rounded to
 * whole euros — the app shows whole euros only (see
 * formatPrice). €10 → €9 (10% off) and €8 (20% off), matching
 * the Vinted reference the sheet is modelled on.
 */
export function offerPresetCents(priceCents: number, pctOff: number): number {
  return Math.round((priceCents * (100 - pctOff)) / 100 / 100) * 100;
}

/**
 * Post an offer and Boxie's verdict into the conversation with
 * the seller (Lucas, 2026-12-11). Shared by the detail footer
 * and the chat card's "Make an offer" button, so both entries
 * behave identically: the buyer's offer message, then Boxie —
 * accepted (with the day picker to follow when the seller set
 * pickup days, Lucas's point 4) or sent to the seller to decide.
 * The acceptance check runs in Supabase (checkOffer) and never
 * reveals the seller's minimum.
 */
export async function postOfferVerdict({
  conversationId,
  buyerId,
  listing,
  offerCents,
  hasPickupDays,
  t,
}: {
  conversationId: string;
  buyerId: string;
  listing: Listing;
  offerCents: number;
  hasPickupDays: boolean;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}): Promise<{ accepted: boolean }> {
  await sendMessage(
    conversationId,
    buyerId,
    t("offer.message", { amount: formatPrice(offerCents) }),
  );
  const accepted = await checkOffer(listing.id, offerCents);
  const sellerFirst = listing.seller.split(" ")[0];
  const boxieText = accepted
    ? hasPickupDays
      ? t("offer.acceptedPick", {
          amount: formatPrice(offerCents),
          title: listing.title,
          seller: sellerFirst,
        })
      : listing.pickup
        ? t("offer.accepted", {
            amount: formatPrice(offerCents),
            title: listing.title,
            location: listing.location,
            pickup: listing.pickup,
          })
        : t("offer.acceptedNoPickup", {
            amount: formatPrice(offerCents),
            title: listing.title,
          })
    : t("offer.sent", {
        amount: formatPrice(offerCents),
        seller: sellerFirst,
      });
  if (listing.sellerId) {
    await sendBoxieMessage(conversationId, listing.sellerId, boxieText);
  }
  return { accepted };
}
