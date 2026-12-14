"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useRequireAuth } from "@/lib/use-require-auth";
import { AuthField } from "@/components/auth/AuthScreen";
import { TopBar } from "../_components";

/**
 * Edit profile (Lucas, 2026-12-10): the 2e "Edit profile" button had
 * no destination, and accounts created manually in Supabase Auth have
 * no name or username — so the profile area fell back to the Marta
 * demo even while logged in. This screen writes the name and
 * username to the profiles row and the auth metadata
 * (AuthContext.updateProfile), with the same rules as signup:
 * username 3–20 letters, numbers or _, lowercased, checked for
 * availability when it changed. Saving returns to the public
 * profile, which now shows the account's own data. No bottom nav
 * on this screen (hidden via BottomNav for /perfil/*).
 */
export default function PerfilEditarPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const { loading, user } = useRequireAuth();
  const { profile, updateProfile, isUsernameAvailable } = useAuth();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [filled, setFilled] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveFailed, setSaveFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  // Pre-fill once the profile arrives (it loads async). This adjusts
  // state during render — the documented way to sync state from
  // props that load later; the effect version trips the
  // set-state-in-effect lint rule. Afterwards the fields belong to
  // the user's typing, and a later profile refresh (after saving)
  // does not clobber them.
  if (!filled && profile) {
    setFullName(profile.full_name ?? "");
    setUsername(profile.username ?? "");
    setFilled(true);
  }

  if (loading || !user) return null;

  const currentName = (profile?.full_name ?? "").trim();
  const currentUsername = (profile?.username ?? "").trim().toLowerCase();
  const cleanUsername = username.trim().toLowerCase();
  const unchanged =
    fullName.trim() === currentName && cleanUsername === currentUsername;
  const canSave =
    !busy && fullName.trim() !== "" && cleanUsername !== "" && !unchanged;

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = t("auth.required");
    if (!cleanUsername) next.username = t("auth.required");
    else if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername))
      next.username = t("auth.usernameFormat");
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setSaveFailed(false);
    if (!validate()) return;
    setBusy(true);
    if (cleanUsername !== currentUsername) {
      if (!(await isUsernameAvailable(cleanUsername))) {
        setBusy(false);
        setErrors((prev) => ({
          ...prev,
          username: t("auth.usernameTaken"),
        }));
        return;
      }
    }
    const result = await updateProfile({
      fullName: fullName.trim(),
      username: cleanUsername,
    });
    setBusy(false);
    if (result.error) {
      setSaveFailed(true);
      return;
    }
    router.push("/perfil/publico");
  }

  return (
    <div className="mx-auto w-full max-w-[560px] px-4">
      <TopBar title={t("perfil.editTitle")} backHref="/perfil/publico" />
      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-4">
        <AuthField
          label={t("auth.fullName")}
          type="text"
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={errors.fullName}
        />
        <AuthField
          label={t("auth.username")}
          type="text"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          error={errors.username}
        />
        {saveFailed && (
          <p role="alert" className="text-[13px] leading-[18px] text-[#c0392b]">
            {t("perfil.saveFailed")}
          </p>
        )}
        <button
          type="submit"
          disabled={!canSave}
          className="bg-ink transition-colors hover:bg-ink/90 flex h-[50px] w-full items-center justify-center rounded-full text-body font-semibold text-white disabled:opacity-40"
        >
          {t("common.save")}
        </button>
      </form>
    </div>
  );
}
