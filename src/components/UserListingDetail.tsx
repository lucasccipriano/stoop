"use client";

import { useEffect, useState } from "react";
import { notFound } from "next/navigation";
import type { Listing } from "@/data/listings";
import { useUserListings } from "@/lib/user-listings";
import { loadRemoteListings } from "@/lib/listings-db";
import { useAuth } from "@/context/AuthContext";
import ListingDetail from "@/components/ListingDetail";

/**
 * Detalhe de um anúncio criado pelo utilizador. O servidor não
 * conhece estes anúncios, por isso são resolvidos no cliente:
 * primeiro o localStorage deste navegador, depois o Supabase
 * (um anúncio publicado noutro dispositivo só existe lá).
 *
 * The local listings are the current account's own (Lucas,
 * 2026-12-10): each account has its own local key, so a second
 * account never resolves the first account's listings here.
 */
export default function UserListingDetail({ id }: { id: string }) {
  const { loading: authLoading } = useAuth();
  const userListings = useUserListings();
  const [remote, setRemote] = useState<Listing[] | null>(null);

  useEffect(() => {
    let alive = true;
    loadRemoteListings(null).then((rows) => {
      if (alive) setRemote(rows);
    });
    return () => {
      alive = false;
    };
  }, []);

  if (authLoading || remote === null) {
    return (
      <p className="mx-auto max-w-7xl px-4 py-16 sm:px-8">
        A carregar anúncio…
      </p>
    );
  }

  const listing =
    userListings.find((l) => l.id === id) ??
    remote.find((l) => l.id === id);

  if (!listing) {
    notFound();
  }

  return <ListingDetail listing={listing} />;
}
