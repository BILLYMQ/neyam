import type { Metadata } from "next";
import Link from "next/link";
import { requireCompanyContext } from "@/lib/auth/company";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { JobApplicationStatusBadge } from "@/components/ui/status-badge";
import type { JobApplication, JobPost, Profile } from "@/types";

export const metadata: Metadata = { title: "Candidatures" };

interface ApplicationRow extends JobApplication {
  job_post: Pick<JobPost, "id" | "title">;
  applicant: Pick<Profile, "first_name" | "last_name">;
}

export default async function EntrepriseApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ offre?: string }>;
}) {
  const { offre } = await searchParams;
  const ctx = await requireCompanyContext();
  const supabase = await createClient();

  let query = supabase
    .from("job_applications")
    .select(
      "*, job_post:job_posts!inner(id, title, company_id), applicant:profiles(first_name, last_name)",
    )
    .eq("job_post.company_id", ctx.companyId)
    .neq("status", "draft")
    .order("submitted_at", { ascending: false });

  if (offre) query = query.eq("job_post_id", offre);

  const { data } = await query;
  const applications = (data ?? []) as unknown as ApplicationRow[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Candidatures</h1>
        <p className="mt-1 text-sm text-slate-500">
          {offre ? "Candidatures pour cette offre." : "Toutes les candidatures reçues par votre entreprise."}
        </p>
      </div>

      {applications.length === 0 ? (
        <EmptyState title="Aucune candidature pour le moment." />
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <Link key={app.id} href={`/entreprise/candidatures/${app.id}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {app.applicant?.first_name} {app.applicant?.last_name}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-500">{app.job_post?.title}</p>
                  </div>
                  <JobApplicationStatusBadge status={app.status} />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
