import { getSupabase } from "@/lib/supabase";
import type { Condition, Listing, ListingStatus } from "@/data/listings";
import { pickupSummary, type SellDraft } from "@/lib/sell-draft";

const BUCKET = "listing-photos";
/** Bundled photo used when a listing has no photos (same as the
    local copy in /publicar). */
const FALLBACK_PHOTO = "/listings/sage-sideboard.jpg";

const CONDITIONS: Condition[] = [
  "New with tags",
  "New",
  "Very good",
  "Good",
  "Fair",
  "Needs repair",
  "Like new",
  "Acceptable",
];

const STATUSES: ListingStatus[] = [
  "Available",
  "Reserved",
  "Available again",
  "Collected",
];

function asCondition(value: unknown): Condition {
  return typeof value === "string" &&
    (CONDITIONS as string[]).includes(value)
    ? (value as Condition)
    : "Good";
}

function asStatus(value: unknown): ListingStatus {
  return typeof value === "string" && (STATUSES as string[]).includes(value)
    ? (value as ListingStatus)
    : "Available";
}

function extensionFor(mime: string): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}

/**
 * Uploads the sell-flow photos (data URLs) to the public
 * `listing-photos` bucket, one file per photo at
 * <user-id>/<listing-id>/<n>.<ext>. Returns the public URLs; a
 * photo that fails to upload is skipped, and a listing with no
 * photos at all falls back to the bundled photo. Never throws —
 * an empty upload still lets the listing row save.
 */
async function uploadListingPhotos(
  userId: string,
  listingId: string,
  photos: string[],
): Promise<string[]> {
  const supabase = getSupabase();
  if (!supabase) return [FALLBACK_PHOTO];
  const urls: string[] = [];
  for (let i = 0; i < photos.length; i++) {
    const photo = photos[i];
    try {
      // Already a remote URL (never the case from the sell flow,
      // but keep it instead of re-uploading).
      if (photo.startsWith("http")) {
        urls.push(photo);
        continue;
      }
      if (!photo.startsWith("data:")) continue;
      const blob = await (await fetch(photo)).blob();
      const path = `${userId}/${listingId}/${i}.${extensionFor(blob.type)}`;
      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, blob, {
          contentType: blob.type || "image/jpeg",
          upsert: true,
        });
      if (error) {
        // The bucket only exists after supabase/listings.sql
        // was run — log it instead of failing silently, so a
        // missing table/bucket shows up in the terminal.
        console.warn("[listings] photo upload failed:", error.message);
        continue;
      }
      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
      if (data?.publicUrl) urls.push(data.publicUrl);
    } catch {
      // One failed photo must not block the listing.
      continue;
    }
  }
  return urls.length > 0 ? urls : [FALLBACK_PHOTO];
}

export type SaveListingInput = {
  userId: string;
  listingId: string;
  draft: SellDraft;
  photos: string[];
  location: string;
  neighbourhood: string;
  latitude: number | null;
  longitude: number | null;
  sellerName: string;
  sellerSince: string;
};

/**
 * The listing row's columns, shared by the insert (publish) and
 * the update (edit): everything except id, seller_id and status —
 * the update must not touch the listing's status (a Reserved
 * listing stays Reserved) or its identity.
 */
/**
 * Canonical listing category (Lucas, 2026-12-12: find could
 * not locate any sofa — "nem com nome armchair"). The rows
 * were written with the DRAFT category ("Armchairs",
 * "Sideboards") because listingRowColumns stored the
 * draft's category verbatim, while the catalogue taxonomy —
 * and everything that matches on it (find's strict category
 * check, the Explore chips) — uses the listing form
 * ("Armchair", "Storage"). Six of the eight names coincide,
 * which is why desks and beds were findable and sofas were
 * not. Write the listing form from now on, and normalize on
 * read so rows already stored in the draft form heal
 * without a republish.
 */
const DRAFT_TO_LISTING_CATEGORY: Record<string, string> = {
  Sideboards: "Storage",
  Desks: "Desks",
  Beds: "Beds",
  Armchairs: "Armchair",
  Tables: "Tables",
  Chairs: "Chairs",
  Storage: "Storage",
  Lighting: "Lighting",
};

function listingCategory(raw: string): string {
  return DRAFT_TO_LISTING_CATEGORY[raw] ?? raw;
}

function listingRowColumns(input: SaveListingInput, imageUrls: string[]) {
  const d = input.draft;
  return {
    title: d.title,
    description: d.description,
    category: listingCategory(d.category),
    material: d.material || null,
    condition: d.condition,
    height_cm: d.heightCm || null,
    width_cm: d.widthCm || null,
    depth_cm: d.depthCm || null,
    brand: d.brand || null,
    weight_kg: d.weightKg || null,
    price_cents: Math.round(d.price * 100),
    urgency: d.urgency,
    pickup_summary: pickupSummary(d),
    pickup_days: d.days,
    pickup_slots: d.slots,
    stable: d.stable,
    smoke_free: d.smokeFree,
    pet_free: d.petFree,
    handle_offers: d.handleOffers,
    highlights: d.highlights,
    location: input.location,
    neighbourhood: input.neighbourhood,
    latitude: input.latitude,
    longitude: input.longitude,
    seller_name: input.sellerName,
    seller_since: input.sellerSince,
    image_urls: imageUrls,
  };
}

/**
 * Saves a published listing to Supabase: photos to Storage, the
 * listing row to public.listings, and — only when the seller set
 * a minimum price — the minimum to listing_private, which only
 * the seller can read (see supabase/listings.sql). Returns true
 * when the row saved. Never throws: any failure returns false
 * and the caller keeps the localStorage copy, so publishing
 * never blocks on the network.
 */
export async function saveListingToSupabase(
  input: SaveListingInput,
): Promise<string[] | null> {
  const supabase = getSupabase();
  if (!supabase) {
    console.warn("[listings] Supabase not configured, local only");
    return null;
  }
  try {
    const imageUrls = await uploadListingPhotos(
      input.userId,
      input.listingId,
      input.photos,
    );
    const d = input.draft;
    const { error } = await supabase.from("listings").insert({
      id: input.listingId,
      seller_id: input.userId,
      ...listingRowColumns(input, imageUrls),
      status: "Available",
    });
    if (error) {
      console.error("[listings] insert failed:", error.message);
      return null;
    }
    // No minimum set (0) means "no minimum": Boxie escalates
    // offers instead of countering, so no private row is needed.
    if (d.lowest > 0) {
      const { error: privError } = await supabase
        .from("listing_private")
        .insert({
          listing_id: input.listingId,
          seller_id: input.userId,
          min_price_cents: Math.round(d.lowest * 100),
        });
      if (privError) {
        console.warn(
          "[listings] min price save failed:",
          privError.message,
        );
      }
    }
    console.log(`[listings] saved ${input.listingId} to Supabase`);
    // The hosted photo URLs, so the caller can swap the local
    // copy's data URLs for them (localStorage quota fix,
    // Lucas, 2026-12-12 — see swapListingPhotosToRemote).
    return imageUrls;
  } catch (err) {
    console.error(
      "[listings] save failed:",
      err instanceof Error ? err.message : err,
    );
    return null;
  }
}

/**
 * Updates a published listing in Supabase (edit, Lucas,
 * 2026-12-11): same columns as the insert, same photos flow —
 * the old files under <user>/<listing>/ are removed first, then
 * the current set is uploaded (uploadListingPhotos keeps http
 * URLs and uploads data URLs). Status is never touched. The
 * minimum price is upserted into listing_private, or deleted
 * when the seller cleared it (lowest 0 = no minimum). Returns
 * true when the row updated. Never throws.
 */
export async function updateListingInSupabase(
  input: SaveListingInput,
): Promise<string[] | null> {
  const supabase = getSupabase();
  if (!supabase) {
    console.warn("[listings] Supabase not configured, local only");
    return null;
  }
  try {
    const folder = `${input.userId}/${input.listingId}`;
    const { data: existing } = await supabase.storage
      .from(BUCKET)
      .list(folder);
    if (existing && existing.length > 0) {
      await supabase.storage
        .from(BUCKET)
        .remove(existing.map((f) => `${folder}/${f.name}`));
    }
    const imageUrls = await uploadListingPhotos(
      input.userId,
      input.listingId,
      input.photos,
    );
    const d = input.draft;
    const { error } = await supabase
      .from("listings")
      .update(listingRowColumns(input, imageUrls))
      .eq("id", input.listingId)
      .eq("seller_id", input.userId);
    if (error) {
      console.error("[listings] update failed:", error.message);
      return null;
    }
    if (d.lowest > 0) {
      const { error: privError } = await supabase
        .from("listing_private")
        .upsert({
          listing_id: input.listingId,
          seller_id: input.userId,
          min_price_cents: Math.round(d.lowest * 100),
        });
      if (privError) {
        console.warn(
          "[listings] min price save failed:",
          privError.message,
        );
      }
    } else {
      await supabase
        .from("listing_private")
        .delete()
        .eq("listing_id", input.listingId);
    }
    console.log(`[listings] updated ${input.listingId} in Supabase`);
    return imageUrls;
  } catch (err) {
    console.error(
      "[listings] update failed:",
      err instanceof Error ? err.message : err,
    );
    return null;
  }
}

/**
 * Deletes a listing from Supabase (Lucas, 2026-12-11): the photos
 * under <user>/<listing>/ first, then the row — the minimum-price
 * row in listing_private disappears with it (on delete cascade).
 * Returns true when there is no remote copy left: also true when
 * Supabase is not configured (there is no remote copy to delete)
 * or the row was never synced. Never throws.
 */
export async function deleteListingFromSupabase(
  listingId: string,
  userId: string,
): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) {
    console.log("[listings] Supabase not configured, local only");
    return true;
  }
  try {
    const folder = `${userId}/${listingId}`;
    const { data: existing } = await supabase.storage
      .from(BUCKET)
      .list(folder);
    if (existing && existing.length > 0) {
      await supabase.storage
        .from(BUCKET)
        .remove(existing.map((f) => `${folder}/${f.name}`));
    }
    const { error } = await supabase
      .from("listings")
      .delete()
      .eq("id", listingId)
      .eq("seller_id", userId);
    if (error) {
      console.error("[listings] delete failed:", error.message);
      return false;
    }
    console.log(`[listings] deleted ${listingId} from Supabase`);
    return true;
  } catch (err) {
    console.error(
      "[listings] delete failed:",
      err instanceof Error ? err.message : err,
    );
    return false;
  }
}

type ListingRow = {
  id: string;
  title: string;
  description: string;
  category: string;
  material: string | null;
  condition: string;
  height_cm: number | null;
  width_cm: number | null;
  depth_cm: number | null;
  brand: string | null;
  weight_kg: number | null;
  price_cents: number;
  status: string;
  location: string;
  neighbourhood: string;
  latitude: number | null;
  longitude: number | null;
  seller_id: string;
  seller_name: string;
  seller_since: string;
  image_urls: string[];
  pickup_summary: string;
  urgency: string | null;
  pickup_days: string[] | null;
  pickup_slots: Record<string, string[]> | null;
  stable: boolean | null;
  smoke_free: boolean | null;
  pet_free: boolean | null;
  handle_offers: boolean | null;
  created_at: string;
};

function toListing(
  row: ListingRow,
  minPriceCents?: number,
): Listing {
  const dims =
    row.height_cm != null && row.width_cm != null && row.depth_cm != null
      ? `${row.height_cm} × ${row.width_cm} × ${row.depth_cm} cm`
      : undefined;
  return {
    id: row.id,
    title: row.title,
    priceCents: row.price_cents,
    category: listingCategory(row.category),
    condition: asCondition(row.condition),
    location: row.location,
    neighbourhood: row.neighbourhood,
    latitude: row.latitude ?? undefined,
    longitude: row.longitude ?? undefined,
    distanceM: 0,
    status: asStatus(row.status),
    seller: row.seller_name || "Seller",
    sellerId: row.seller_id,
    sellerSince: row.seller_since || "",
    createdAt: row.created_at.slice(0, 10),
    description: row.description,
    image: row.image_urls?.[0] ?? "",
    photos:
      row.image_urls && row.image_urls.length > 0
        ? row.image_urls
        : undefined,
    imageAlt: row.title,
    tile: "#F6F3EF",
    brand: row.brand ?? undefined,
    material: row.material ?? undefined,
    weightKg: row.weight_kg ?? undefined,
    dimensions: dims,
    pickup: row.pickup_summary || undefined,
    pickupUrgency: row.urgency ?? undefined,
    pickupDays: row.pickup_days ?? undefined,
    pickupSlots: row.pickup_slots ?? undefined,
    stable: row.stable ?? undefined,
    smokeFree: row.smoke_free ?? undefined,
    petFree: row.pet_free ?? undefined,
    handleOffers: row.handle_offers ?? undefined,
    minPriceCents,
  };
}

/**
 * Loads only the current user's own listings from Supabase, newest
 * first (for 1e.1 · Your listings). Never throws: any failure
 * returns [] and the screen falls back to the local listings.
 */
export async function loadMyListings(
  userId: string,
): Promise<Listing[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("listings")
      .select("*")
      .eq("seller_id", userId)
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    const rows = data as unknown as ListingRow[];
    const { data: priv } = await supabase
      .from("listing_private")
      .select("listing_id, min_price_cents")
      .eq("seller_id", userId);
    const minByListing = new Map(
      ((priv ?? []) as { listing_id: string; min_price_cents: number }[]).map(
        (p) => [p.listing_id, p.min_price_cents],
      ),
    );
    return rows.map((row) => toListing(row, minByListing.get(row.id)));
  } catch {
    return [];
  }
}

/**
 * Loads one listing from Supabase by id (Lucas, 2026-12-11): the
 * real chat answers from the listing, and the catalogue that
 * useAllListings() merges loads in the background — a buyer who
 * sends the first question before that fetch resolves would
 * otherwise get no Boxie reply at all, with nothing in the
 * console to say why. Never throws: any failure returns null.
 */
export async function loadListingById(
  listingId: string,
): Promise<Listing | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("listings")
      .select("*")
      .eq("id", listingId)
      .single();
    if (error || !data) return null;
    return toListing(data as unknown as ListingRow);
  } catch {
    return null;
  }
}
export async function loadRemoteListings(
  userId: string | null,
): Promise<Listing[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("listings")
      .select("*")
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    const rows = data as unknown as ListingRow[];
    let minByListing = new Map<string, number>();
    if (userId) {
      const { data: priv } = await supabase
        .from("listing_private")
        .select("listing_id, min_price_cents")
        .eq("seller_id", userId);
      if (priv) {
        minByListing = new Map(
          (priv as { listing_id: string; min_price_cents: number }[]).map(
            (p) => [p.listing_id, p.min_price_cents],
          ),
        );
      }
    }
    return rows.map((row) => toListing(row, minByListing.get(row.id)));
  } catch {
    return [];
  }
}
