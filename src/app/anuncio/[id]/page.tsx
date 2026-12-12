import type { Metadata } from "next";
import { getListingById, LISTINGS } from "@/data/listings";
import ListingDetail from "@/components/ListingDetail";
import UserListingDetail from "@/components/UserListingDetail";

export function generateStaticParams() {
  return LISTINGS.map((listing) => ({ id: listing.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const listing = getListingById(id);
  if (!listing) {
    return { title: "Listing not found" };
  }
  return {
    title: listing.title,
    description: listing.description.slice(0, 160),
    openGraph: {
      title: listing.title,
      description: listing.description.slice(0, 160),
      images: [{ url: listing.image, alt: listing.imageAlt }],
    },
  };
}

export default async function ListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = getListingById(id);

  // Anúncios criados pelo utilizador vivem no localStorage do navegador.
  if (!listing) {
    return <UserListingDetail id={id} />;
  }

  return <ListingDetail listing={listing} />;
}
