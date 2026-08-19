import "server-only";

import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import type { Company, CompanyMemberRole, Profile } from "@/types";

export interface CompanyContext {
  profile: Profile;
  companyId: string;
  company: Company;
  role: CompanyMemberRole;
}

/**
 * Résout l'entreprise "courante" d'un profil authentifié : la plus ancienne
 * adhésion active. Un profil peut appartenir à plusieurs entreprises, mais
 * la Phase 6.5 ne gère qu'un contexte entreprise actif à la fois côté UI
 * (limitation connue, cf. rapport final).
 */
export async function getCompanyContext(): Promise<CompanyContext | null> {
  const profile = await requireProfile("/entreprise");
  const supabase = await createClient();

  const { data } = await supabase
    .from("company_members")
    .select("role, company_id, companies(*)")
    .eq("profile_id", profile.id)
    .eq("status", "active")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!data || !data.companies) return null;

  return {
    profile,
    companyId: data.company_id,
    company: data.companies as unknown as Company,
    role: data.role as CompanyMemberRole,
  };
}

export async function requireCompanyContext(): Promise<CompanyContext> {
  const ctx = await getCompanyContext();
  if (!ctx) redirect("/entreprise");
  return ctx;
}
