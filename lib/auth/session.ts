import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile, UserRole } from "@/types";

/**
 * Récupère le profil de l'utilisateur authentifié courant, ou `null` s'il
 * n'est pas connecté. Ne fait jamais confiance à une donnée client : lit
 * toujours `profiles` en base via le client Supabase authentifié (RLS
 * appliquée).
 */
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (profile as Profile) ?? null;
}

/** Redirige vers /connexion si l'utilisateur n'est pas authentifié. */
export async function requireProfile(nextPath?: string): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) {
    const params = nextPath
      ? `?next=${encodeURIComponent(nextPath)}`
      : "";
    redirect(`/connexion${params}`);
  }
  return profile;
}

/**
 * Redirige vers /connexion si non authentifié, ou vers l'accueil si le
 * rôle ne correspond pas. À utiliser dans les layouts serveur des espaces
 * protégés (/worker, /client, /admin) — la RLS reste la garantie ultime.
 */
export async function requireRole(
  role: UserRole,
  nextPath?: string,
): Promise<Profile> {
  const profile = await requireProfile(nextPath);
  if (profile.role !== role) {
    redirect("/");
  }
  return profile;
}

export async function requireAdmin(): Promise<Profile> {
  return requireRole("admin", "/admin");
}
