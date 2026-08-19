import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { CompanyVerificationStatusBadge, JobPostStatusBadge } from "@/components/ui/status-badge";
import { VerifyCompanyActions } from "@/components/admin/verify-company-actions";
import { COMPANY_MEMBER_ROLE_LABELS } from "@/lib/constants";
import type { Company, CompanyMemberRole, JobPost, Profile } from "@/types";

export const metadata: Metadata = { title: "Entreprise" };

export default async function AdminCompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdmin();
  const supabase = await createClient();

  const { data: company } = await supabase.from("companies").select("*").eq("id", id).maybeSingle();
  if (!company) {
    notFound();
  }

  const [{ data: members }, { data: jobs }] = await Promise.all([
    supabase
      .from("company_members")
      .select("profile_id, role, profile:profiles(first_name, last_name, email)")
      .eq("company_id", id)
      .eq("status", "active"),
    supabase.from("job_posts").select("*").eq("company_id", id).order("created_at", { ascending: false }),
  ]);

  const companyRow = company as Company;
  const memberList = (members ?? []) as unknown as {
    profile_id: string;
    role: CompanyMemberRole;
    profile: Pick<Profile, "first_name" | "last_name" | "email">;
  }[];
  const jobList = (jobs ?? []) as JobPost[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{companyRow.name}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {companyRow.industry || "Secteur non renseigné"} · {companyRow.city || "Ville non renseignée"}
          </p>
        </div>
        <CompanyVerificationStatusBadge status={companyRow.verification_status} />
      </div>

      <Card>
        <CardContent className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Vérification</h2>
          <VerifyCompanyActions companyId={companyRow.id} status={companyRow.verification_status} />
        </CardContent>
      </Card>

      {companyRow.registration_number && (
        <Card>
          <CardContent>
            <p className="text-sm text-slate-700">RCCM : {companyRow.registration_number}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Équipe</h2>
          {memberList.length === 0 ? (
            <p className="text-sm text-slate-500">Aucun membre.</p>
          ) : (
            <div className="space-y-2">
              {memberList.map((m) => (
                <div key={m.profile_id} className="flex items-center justify-between text-sm">
                  <span className="text-slate-800">
                    {m.profile?.first_name} {m.profile?.last_name} ({m.profile?.email})
                  </span>
                  <span className="text-slate-500">{COMPANY_MEMBER_ROLE_LABELS[m.role]}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Offres d&apos;emploi</h2>
        {jobList.length === 0 ? (
          <EmptyState title="Aucune offre créée par cette entreprise." />
        ) : (
          <Card>
            <div className="divide-y divide-slate-100">
              {jobList.map((job) => (
                <div key={job.id} className="flex items-center justify-between px-5 py-3 sm:px-6">
                  <p className="text-sm text-slate-800">{job.title}</p>
                  <JobPostStatusBadge status={job.status} />
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
