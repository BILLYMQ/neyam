import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { EmptyState } from "@/components/ui/empty-state";
import { JobPostCard } from "@/components/jobs/job-post-card";
import { ButtonLink } from "@/components/ui/button";
import type { Company, JobMatchResult, JobPost } from "@/types";

export const metadata: Metadata = { title: "Emplois recommandés" };

export default async function WorkerJobsPage() {
  const profile = await requireRole("worker", "/worker/emplois");
  const supabase = await createClient();

  const { data: worker } = await supabase
    .from("workers")
    .select("id")
    .eq("profile_id", profile.id)
    .single();

  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const { data: matches } = await supabase.rpc("match_jobs_for_worker", {
    p_worker_id: worker.id,
    p_limit: 30,
    p_offset: 0,
  });

  const matchList = (matches ?? []) as JobMatchResult[];
  const jobIds = matchList.map((m) => m.job_post_id);

  let jobsById = new Map<string, JobPost & { company: Pick<Company, "name"> }>();
  if (jobIds.length > 0) {
    const { data: jobs } = await supabase
      .from("job_posts")
      .select("*, company:companies(name)")
      .in("id", jobIds);
    jobsById = new Map(
      ((jobs ?? []) as unknown as (JobPost & { company: Pick<Company, "name"> })[]).map((j) => [j.id, j]),
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Emplois recommandés</h1>
          <p className="mt-1 text-sm text-slate-500">
            Basé sur vos compétences et votre ville. Complétez vos préférences pour affiner ces
            recommandations.
          </p>
        </div>
        <ButtonLink href="/emplois" variant="outline" size="sm">
          Voir toutes les offres
        </ButtonLink>
      </div>

      {matchList.length === 0 ? (
        <EmptyState
          title="Aucune recommandation pour le moment."
          description="Ajoutez des compétences à votre profil et activez la recherche active dans vos préférences pour recevoir des recommandations."
          action={
            <ButtonLink href="/worker/preferences-emploi" size="sm">
              Mes préférences
            </ButtonLink>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matchList.map((match) => {
            const job = jobsById.get(match.job_post_id);
            if (!job) return null;
            return (
              <JobPostCard
                key={match.job_post_id}
                href={`/emplois/${job.slug}`}
                title={match.title}
                companyName={match.company_name}
                city={match.city}
                employmentType={match.employment_type}
                workplaceType={job.workplace_type}
                salaryMin={match.salary_min}
                salaryMax={match.salary_max}
                salaryPeriod={job.salary_period}
                currency={job.currency}
                matchesSkill={match.matches_skill}
                matchesCity={match.matches_city}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
