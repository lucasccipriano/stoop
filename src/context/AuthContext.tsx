"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import {
  getSupabase,
  isSupabaseConfigured,
  type LocationStatus,
  type Profile,
} from "@/lib/supabase";
import {
  startPresence,
  stopPresence,
  touchLastSeen,
} from "@/lib/presence";

/**
 * Auth state for the onboarding flow (Figma section A · Onboarding &
 * login, plus the A2 · Criar conta flow from Screens 2.0).
 *
 * - `user` is the Supabase session user (null when logged out or when
 *   Supabase is not configured yet).
 * - `profile` is the row in public.profiles (username, full name,
 *   birth date, location). It is created from the signup metadata on
 *   the first session after the email confirmation.
 * - `locationStatus` drives the A4 gate: after login, "undecided"
 *   goes to /localizacao; "granted"/"declined" go straight back to
 *   where the user came from.
 *
 * Everything degrades to logged-out when Supabase is not configured,
 * so the prototype keeps working before Lucas pastes the keys.
 */

type AuthContextValue = {
  configured: boolean;
  loading: boolean;
  user: User | null;
  profile: Profile | null;
  locationStatus: LocationStatus;
  signUp: (
    input: {
      username: string;
      fullName: string;
      birthDate: string;
      email: string;
      password: string;
    },
    next?: string,
  ) => Promise<{ error?: string }>;
  signIn: (input: {
    identifier: string;
    password: string;
  }) => Promise<{ error?: string; locationStatus?: LocationStatus }>;
  signOut: () => Promise<void>;
  resendConfirmation: (
    email: string,
    next?: string,
  ) => Promise<{ error?: string }>;
  sendPasswordReset: (email: string) => Promise<{ error?: string }>;
  updatePassword: (password: string) => Promise<{ error?: string }>;
  updateProfile: (input: {
    fullName: string;
    username: string;
  }) => Promise<{ error?: string }>;
  setLocation: (
    status: LocationStatus,
    coords?: { latitude: number; longitude: number },
  ) => Promise<void>;
  isUsernameAvailable: (username: string) => Promise<boolean>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Demo auto-login (Lucas, 2026-12-15): the prototype opens
 * already signed in to the shared test account, so a visitor
 * (a recruiter, a reviewer) lands inside the app instead of
 * on the login gate. The credentials come from
 * NEXT_PUBLIC_DEMO_USERNAME / NEXT_PUBLIC_DEMO_PASSWORD — a
 * throwaway account whose password is already public (it goes
 * out in Lucas's cover letters), never a personal account.
 * A manual sign-out sets a localStorage flag that turns the
 * auto-login off for this browser until the next manual
 * sign-in, so choosing to leave is respected. With the env
 * vars unset (or Supabase unconfigured) nothing changes.
 */
const DEMO_OFF_KEY = "stoops:demo-off";

function demoAutoLoginOff(): boolean {
  try {
    return window.localStorage.getItem(DEMO_OFF_KEY) === "1";
  } catch {
    return false;
  }
}

function setDemoAutoLoginOff(off: boolean): void {
  try {
    if (off) window.localStorage.setItem(DEMO_OFF_KEY, "1");
    else window.localStorage.removeItem(DEMO_OFF_KEY);
  } catch {
    // Storage unavailable (private mode): the flag is a
    // courtesy, not a gate — carry on without it.
  }
}

async function signInAsDemo(): Promise<User | null> {
  const supabase = getSupabase();
  const identifier = process.env.NEXT_PUBLIC_DEMO_USERNAME;
  const password = process.env.NEXT_PUBLIC_DEMO_PASSWORD;
  if (!supabase || !identifier || !password) return null;
  if (demoAutoLoginOff()) return null;
  try {
    let email = identifier.trim();
    if (!email.includes("@")) {
      // Same username resolution as the manual sign-in.
      const { data, error } = await supabase.rpc("email_for_username", {
        p_username: email.toLowerCase(),
      });
      if (error || !data) return null;
      email = data as string;
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return null;
    return data.user ?? null;
  } catch {
    // Offline or unreachable: stay signed out; the next load
    // tries again.
    return null;
  }
}

function callbackUrl(path: string): string {
  return `${window.location.origin}/auth/callback?next=${encodeURIComponent(path)}`;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [configured] = useState(isSupabaseConfigured());
  const [loading, setLoading] = useState(isSupabaseConfigured());
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const loadProfile = useCallback(async (userId: string) => {
    const supabase = getSupabase();
    if (!supabase) return null;
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    return (data as Profile | null) ?? null;
  }, []);

  const ensureProfile = useCallback(
    async (u: User) => {
      const existing = await loadProfile(u.id);
      if (existing) {
        setProfile(existing);
        return existing;
      }
      // First session after the email confirmation: create the row
      // from the metadata captured at signup (A2 fields).
      const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
      const supabase = getSupabase();
      if (!supabase) return null;
      const { data } = await supabase
        .from("profiles")
        .upsert(
          {
            id: u.id,
            username:
              typeof meta.username === "string" ? meta.username : null,
            full_name:
              typeof meta.full_name === "string" ? meta.full_name : null,
            birth_date:
              typeof meta.birth_date === "string" ? meta.birth_date : null,
            email: u.email ?? null,
            location_status: "undecided",
          },
          { onConflict: "id" },
        )
        .select("*")
        .maybeSingle();
      const created = (data as Profile | null) ?? null;
      setProfile(created);
      return created;
    },
    [loadProfile],
  );

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    let alive = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!alive) return;
      let sessionUser = data.session?.user ?? null;
      if (!sessionUser) {
        // No session of the visitor's own: fall back to the
        // demo account, when one is configured (see
        // signInAsDemo above). Awaited before loading clears,
        // so gated screens never flash the login gate first.
        sessionUser = await signInAsDemo();
        if (!alive) return;
      }
      setUser(sessionUser);
      if (sessionUser) await ensureProfile(sessionUser);
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!alive) return;
        const sessionUser = session?.user ?? null;
        setUser(sessionUser);
        if (sessionUser) await ensureProfile(sessionUser);
        else setProfile(null);
      },
    );
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, [ensureProfile]);

  // Presence + last-seen heartbeat (Lucas, 2026-12-11): while
  // an account is signed in, it joins the Realtime Presence
  // channel (so other users see it "Online" in the chat top
  // bar) and stamps profiles.last_seen_at — on sign-in, about
  // once a minute while the app is open, and when the tab
  // comes back. Signing out (user → null) runs the cleanup.
  const presenceUserId = user?.id ?? null;
  useEffect(() => {
    if (!presenceUserId) return;
    const uid = presenceUserId;
    startPresence(uid);
    void touchLastSeen(uid);
    let last = Date.now();
    const interval = setInterval(() => {
      last = Date.now();
      void touchLastSeen(uid);
    }, 60_000);
    function onVisible() {
      if (
        document.visibilityState === "visible" &&
        Date.now() - last > 60_000
      ) {
        last = Date.now();
        void touchLastSeen(uid);
      }
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
      stopPresence();
    };
  }, [presenceUserId]);

  const isUsernameAvailable = useCallback(async (username: string) => {
    const supabase = getSupabase();
    if (!supabase) return false;
    // SECURITY DEFINER rpc from supabase/profiles.sql. If Lucas has
    // not run the SQL yet the rpc is missing — fail open and let the
    // unique constraint on profiles.username catch a clash later.
    // A network failure also fails open: the signup attempt itself
    // reports it as a network error instead of crashing here.
    try {
      const { data, error } = await supabase.rpc("is_username_available", {
        p_username: username,
      });
      if (error) return true;
      return data === true;
    } catch {
      return true;
    }
  }, []);

  const signUp = useCallback(
    async (
      input: {
        username: string;
        fullName: string;
        birthDate: string;
        email: string;
        password: string;
      },
      next = "/localizacao",
    ) => {
      const supabase = getSupabase();
      if (!supabase) return { error: "not-configured" };
      try {
        const { error } = await supabase.auth.signUp({
          email: input.email,
          password: input.password,
          options: {
            data: {
              username: input.username,
              full_name: input.fullName,
              birth_date: input.birthDate,
            },
            emailRedirectTo: callbackUrl(next),
          },
        });
        if (error) {
          // 429 from Supabase Auth: too many signup attempts in the
          // window (signups + resends count together). The account
          // was NOT created and no email was sent — retrying right
          // away only extends the block, so the UI says so.
          if (
            error.status === 429 ||
            /too many|rate limit/i.test(error.message)
          ) {
            return { error: "rate-limited" };
          }
          // Supabase only says "already registered" when email
          // confirmation is off; with confirmation on it answers
          // success to avoid enumerating accounts, so the duplicate
          // case surfaces at login instead (see DECISIONS.md).
          if (/already registered|already exists/i.test(error.message)) {
            return { error: "email-registered" };
          }
          return { error: "signup-failed" };
        }
        return {};
      } catch {
        // Offline or unreachable: supabase-js throws instead of
        // returning an error, so map it to a case the form can show
        // instead of leaving the button stuck on "Creating…".
        return { error: "network-error" };
      }
    },
    [],
  );

  const signIn = useCallback(
    async (input: { identifier: string; password: string }) => {
      const supabase = getSupabase();
      if (!supabase) return { error: "not-configured" };
      let email = input.identifier.trim();
      if (!email.includes("@")) {
        // "Email or username" (A3): resolve the username to its email
        // through the SECURITY DEFINER rpc from supabase/profiles.sql.
        const { data, error } = await supabase.rpc("email_for_username", {
          p_username: email.toLowerCase(),
        });
        if (error || !data) return { error: "invalid-credentials" };
        email = data as string;
      }
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: input.password,
      });
      if (error) {
        if (/email not confirmed/i.test(error.message)) {
          return { error: "email-not-confirmed" };
        }
        return { error: "invalid-credentials" };
      }
      if (data.user) {
        // A manual sign-in re-arms the demo auto-login: the
        // sign-out flag only stands until the next login.
        setDemoAutoLoginOff(false);
        // The profile is loaded here (awaited) so the caller gets
        // the fresh location status — the login screen must not
        // decide from the pre-login status ("undecided"), or the
        // location screen would show on every login (Lucas,
        // 2026-12-11). A first session creates the row as
        // "undecided", so a new account still sees it once.
        const prof = await ensureProfile(data.user);
        return { locationStatus: prof?.location_status ?? "undecided" };
      }
      return {};
    },
    [ensureProfile],
  );

  const signOut = useCallback(async () => {
    // A manual sign-out also turns the demo auto-login off for
    // this browser (see DEMO_OFF_KEY above): leaving the demo
    // account must not bounce the visitor straight back in.
    setDemoAutoLoginOff(true);
    const supabase = getSupabase();
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }, []);

  const resendConfirmation = useCallback(
    async (email: string, next = "/localizacao") => {
      const supabase = getSupabase();
      if (!supabase) return { error: "not-configured" };
      try {
        const { error } = await supabase.auth.resend({
          type: "signup",
          email,
          options: { emailRedirectTo: callbackUrl(next) },
        });
        if (!error) return {};
        if (
          error.status === 429 ||
          /too many|rate limit/i.test(error.message)
        ) {
          return { error: "rate-limited" };
        }
        return { error: "resend-failed" };
      } catch {
        return { error: "network-error" };
      }
    },
    [],
  );

  const sendPasswordReset = useCallback(async (email: string) => {
    const supabase = getSupabase();
    if (!supabase) return { error: "not-configured" };
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: callbackUrl("/login/nova-senha"),
    });
    return error ? { error: "reset-failed" } : {};
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const supabase = getSupabase();
    if (!supabase) return { error: "not-configured" };
    const { error } = await supabase.auth.updateUser({ password });
    return error ? { error: "update-failed" } : {};
  }, []);

  /**
   * Edit profile (Lucas, 2026-12-10): writes the name and username to
   * the profiles row (RLS: a user updates only their own row) and to
   * the auth metadata, so the profile area and any future signup-time
   * read agree. The local profile state is refreshed from the row
   * afterwards, so the profile screens show the new values at once.
   * Callers check username availability first when it changed.
   */
  const updateProfile = useCallback(
    async (input: { fullName: string; username: string }) => {
      const supabase = getSupabase();
      if (!supabase || !user) return { error: "not-configured" };
      const { error: rowError } = await supabase
        .from("profiles")
        .update({
          full_name: input.fullName,
          username: input.username,
        })
        .eq("id", user.id);
      if (rowError) return { error: "update-failed" };
      const { error: metaError } = await supabase.auth.updateUser({
        data: { full_name: input.fullName, username: input.username },
      });
      if (metaError) return { error: "update-failed" };
      const fresh = await loadProfile(user.id);
      if (fresh) setProfile(fresh);
      return {};
    },
    [loadProfile, user],
  );

  const setLocation = useCallback(
    async (
      status: LocationStatus,
      coords?: { latitude: number; longitude: number },
    ) => {
      if (!user) return;
      // One value for the session and the row (Lucas,
      // 2026-12-12, wrong pickup map): before, turning the
      // location off kept the old coordinates in the session
      // while nulling them in the database, so a listing
      // published in that session still carried a place the
      // profile no longer had. Declined clears both; a
      // status change without fresh coordinates keeps both.
      const latitude =
        coords?.latitude ??
        (status === "declined" ? null : (profile?.latitude ?? null));
      const longitude =
        coords?.longitude ??
        (status === "declined" ? null : (profile?.longitude ?? null));
      setProfile((prev) =>
        prev
          ? { ...prev, location_status: status, latitude, longitude }
          : prev,
      );
      const supabase = getSupabase();
      if (!supabase) return;
      await supabase.from("profiles").upsert(
        {
          id: user.id,
          location_status: status,
          latitude,
          longitude,
        },
        { onConflict: "id" },
      );
    },
    [user, profile],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      configured,
      loading,
      user,
      profile,
      locationStatus: profile?.location_status ?? "undecided",
      signUp,
      signIn,
      signOut,
      resendConfirmation,
      sendPasswordReset,
      updatePassword,
      updateProfile,
      setLocation,
      isUsernameAvailable,
    }),
    [
      configured,
      loading,
      user,
      profile,
      signUp,
      signIn,
      signOut,
      resendConfirmation,
      sendPasswordReset,
      updatePassword,
      updateProfile,
      setLocation,
      isUsernameAvailable,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
