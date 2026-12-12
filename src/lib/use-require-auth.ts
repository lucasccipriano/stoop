"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

/**
 * Login gate (Lucas, 2026-12-10): Saved, Messages and the Boxie
 * chat are for accounts only. A logged-out user is sent to /login
 * with the current page (or the given destination) as returnTo, so
 * they come back after signing in — the same return trip the
 * detail footer ("Ask seller" / "Make an offer") already uses.
 * Returns the auth state; pages render nothing while the session
 * is loading or the redirect is running, so protected content
 * never flashes for guests.
 */
export function useRequireAuth(returnTo?: string) {
  const { loading, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const target = returnTo ?? pathname;
  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?returnTo=${encodeURIComponent(target)}`);
    }
  }, [loading, user, target, router]);
  return { loading, user };
}
