import type { Metadata } from "next";
import { requireCompanyContext } from "@/lib/auth/company";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { CompanyVerificationStatusBadge } from "@/components/ui/status-badge";
import { CompanyMembersManager } from "@/components/company/company-members-manager";
import type { CompanyMemberRole, Profile } from "@/types";

export const metadata: Metadata = { title: "Paramètres entreprise" };

export default async function EntrepriseSettingsPage() {
  const ctx = await requireCompanyContext();
  const supabase = await createClient();

  const [{ data: members }, { data: invitations }] = await Promise.all([
    supabase
      .from("company_members")
      .select("profile_id, role, profile:profiles(first_name, last_name, email)")
      .eq("company_id", ctx.companyId)
      .eq("status", "active")
      .order("created_at"),
    supabase
      .from("company_member_invitations")
      .select("id, email, role, status")
      .eq("company_id", ctx.companyId)
      .order("created_at", { ascending: false }),
  ]);

  const memberList = (members ?? []) as unknown as {
    profile_id: string;
    role: CompanyMemberRole;
    profile: Pick<Profile, "first_name" | "last_name" | "email">;
  }[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Paramètres entreprise</h1>
        <p className="mt-1 text-sm text-slate-500">Informations de l&apos;entreprise et gestion de l&apos;équipe.</p>
      </div>

      <Card>
        <CardContent className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">{ctx.company.name}</h2>
            <CompanyVerificationStatusBadge status={ctx.company.verification_status} />
          </div>
          {ctx.company.description && <p className="text-sm text-slate-600">{ctx.company.description}</p>}
          <dl className="grid grid-cols-2 gap-3 text-sm">
            {ctx.company.industry && (
              <div>
                <dt className="text-slate-500">Secteur</dt>
                <dd className="text-slate-900">{ctx.company.industry}</dd>
              </div>
            )}
            {ctx.company.city && (
              <div>
                <dt className="text-slate-500">Ville</dt>
                <dd className="text-slate-900">{ctx.company.city}</dd>
              </div>
            )}
            {ctx.company.phone && (
              <div>
                <dt className="text-slate-500">Téléphone</dt>
                <dd className="text-slate-900">{ctx.company.phone}</dd>
              </div>
            )}
            {ctx.company.email && (
              <div>
                <dt className="text-slate-500">E-mail</dt>
                <dd className="text-slate-900">{ctx.company.email}</dd>
              </div>
            )}
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <h2 className="mb-4 text-sm font-semibold text-slate-900">Équipe</h2>
          <CompanyMembersManager companyId={ctx.companyId} members={memberList} invitations={invitations ?? []} />
        </CardContent>
      </Card>
    </div>
  );
}
