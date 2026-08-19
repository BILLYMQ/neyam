import type { Metadata } from "next";
import Link from "next/link";
import { requireCompanyContext } from "@/lib/auth/company";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { JobPostStatusBadge } from "@/components/ui/status-badge";
import { EMPLOYMENT_TYPE_LABELS } from "@/lib/constants";
import type { JobPost } from "@/types";

export const metadata: Metadata = { title: "Offres d'emploi" };

export default async function EntrepriseJobPostsPage() {
  const ctx = await requireCompanyContext();
  const supabase = await createClient();

  const { data } = await supabase
    .from("job_posts")
    .select("*")
    .eq("company_id", ctx.companyId)
    .order("created_at", { ascending: false });

  const jobs = (data ?? []) as JobPost[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Offres d&apos;emploi</h1>
          <p className="mt-1 text-sm text-slate-500">Gérez vos offres publiées et en préparation.</p>
        </div>
        <ButtonLink href="/entreprise/offres/nouvelle">Publier une offre</ButtonLink>
      </div>

      {jobs.length === 0 ? (
        <EmptyState
          title="Aucune offre créée."
          description="Publiez votre première offre pour commencer à recevoir des candidatures."
          action={<ButtonLink href="/entreprise/offres/nouvelle">Publier une offre</ButtonLink>}
        />
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <Link key={job.id} href={`/entreprise/offres/${job.id}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{job.title}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {EMPLOYMENT_TYPE_LABELS[job.employment_type]} · {job.city ?? "Toutes villes"} ·{" "}
                      {job.positions_filled}/{job.positions_available} poste(s) pourvu(s)
                    </p>
                  </div>
                  <JobPostStatusBadge status={job.status} />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
