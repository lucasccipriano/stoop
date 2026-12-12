import { useAuth } from "@/context/AuthContext";

/**
 * First name of the logged-in user, for greetings that address them
 * by name ("What do you want to do today, …?", "Hi, …").
 *
 * - Logged out: `firstName` is null and `loggedIn` is false — callers
 *   keep the Figma demo name ("Marta") as drawn.
 * - Logged in with a name on file: the account's first name.
 * - Logged in without a name on file (e.g. an account created manually
 *   in Supabase Auth, which has no full name): `firstName` is null but
 *   `loggedIn` is true — callers must NOT fall back to "Marta" for a
 *   logged-in user, they show the greeting without a name instead.
 *
 * Same source as the profile heading in src/app/perfil/page.tsx
 * (profiles.full_name, then the auth metadata full_name).
 */
export function useFirstName(): {
  firstName: string | null;
  loggedIn: boolean;
} {
  const { user, profile } = useAuth();
  const fullName =
    profile?.full_name ??
    (typeof user?.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null);
  const first = fullName ? fullName.split(" ")[0] : "";
  return { firstName: first ? first : null, loggedIn: !!user };
}
