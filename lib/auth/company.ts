import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import type { Company, CompanyMemberRole, Profile } from "@/types";

export const ACTIVE_COMPANY_COOKIE = "neyam_active_company";

export interface CompanyMembership {
  companyId: string;
  role: CompanyMemberRole;
  company: Company;
}

export interface CompanyContext {
  profile: Profile;
  companyId: string;
  company: Company;
  role: CompanyMemberRole;
  memberships: CompanyMembership[];
}

/**
 * Liste TOUTES les adhésions actives du profil — jamais une seule ligne
 * devinée par LIMIT 1. C'est la source de vérité pour savoir à quelles
 * entreprises l'utilisateur a réellement accès (§20).
 */
export async function listCompanyMemberships(): Promise<{
  profile: Profile;
  memberships: CompanyMembership[];
}> {
  const profile = await requireProfile("/entreprise");
  const supabase = await createClient();

  const { data } = await supabase
    .from("company_members")
    .select("role, company_id, companies(*)")
    .eq("profile_id", profile.id)
    .eq("status", "active")
    .order("created_at", { ascending: true });

  const memberships = (
    (data ?? []) as unknown as { role: CompanyMemberRole; company_id: string; companies: Company | null }[]
  )
    .filter((m): m is { role: CompanyMemberRole; company_id: string; companies: Company } => m.companies !== null)
    .map((m) => ({ companyId: m.company_id, role: m.role, company: m.companies }));

  return { profile, memberships };
}

/**
 * Résout l'entreprise "active" : la préférence stockée en cookie httpOnly SI
 * elle correspond à une adhésion réellement active (revérifiée en base à
 * chaque appel — le cookie n'est jamais une source d'autorisation, seulement
 * un choix d'affichage), sinon la plus ancienne adhésion. Changer le cookie
 * dans le navigateur ne peut donc jamais donner accès à une entreprise dont
 * l'utilisateur n'est pas membre : `.find()` échouerait et retomberait sur
 * une adhésion légitime (§20-21).
 */
export async function getCompanyContext(): Promise<CompanyContext | null> {
  const { profile, memberships } = await listCompanyMemberships();
  if (memberships.length === 0) return null;

  const cookieStore = await cookies();
  const preferredId = cookieStore.get(ACTIVE_COMPANY_COOKIE)?.value;
  const selected = memberships.find((m) => m.companyId === preferredId) ?? memberships[0];

  return {
    profile,
    companyId: selected.companyId,
    company: selected.company,
    role: selected.role,
    memberships,
  };
}

export async function requireCompanyContext(): Promise<CompanyContext> {
  const ctx = await getCompanyContext();
  if (!ctx) redirect("/entreprise");
  return ctx;
}
