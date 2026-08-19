import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCompanyContext } from "@/lib/auth/company";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { JobPostStatusBadge } from "@/components/ui/status-badge";
import { JobPostStatusActions } from "@/components/jobs/job-post-status-actions";
import { JobPostSkillsForm } from "@/components/company/job-post-skills-form";
import { JobPostQuestionsForm } from "@/components/company/job-post-questions-form";
import { EMPLOYMENT_TYPE_LABELS } from "@/lib/constants";
import type { JobApplicationQuestion, JobPost, Skill } from "@/types";

export const metadata: Metadata = { title: "Détail de l'offre" };

export default async function EntrepriseJobPostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ctx = await requireCompanyContext();
  const supabase = await createClient();

  const { data } = await supabase
    .from("job_posts")
    .select("*")
    .eq("id", id)
    .eq("company_id", ctx.companyId)
    .maybeSingle();

  if (!data) {
    notFound();
  }

  const job = data as JobPost;

  const [{ data: allSkills }, { data: jobSkills }, { data: questions }, { count: applicationCount }] =
    await Promise.all([
      supabase.from("skills").select("*").eq("is_active", true).order("name"),
      supabase.from("job_post_skills").select("skill_id").eq("job_post_id", job.id),
      supabase.from("job_application_questions").select("*").eq("job_post_id", job.id).order("position"),
      supabase
        .from("job_applications")
        .select("id", { count: "exact", head: true })
        .eq("job_post_id", job.id),
    ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{job.title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {EMPLOYMENT_TYPE_LABELS[job.employment_type]} · {job.city ?? "Toutes villes"}
          </p>
        </div>
        <JobPostStatusBadge status={job.status} />
      </div>

      <Card>
        <CardContent className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Statut de l&apos;offre</h2>
          <JobPostStatusActions jobPostId={job.id} status={job.status} />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">Candidatures reçues</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{applicationCount ?? 0}</p>
          </div>
          <ButtonLink href={`/entreprise/candidatures?offre=${job.id}`} variant="outline" size="sm">
            Voir les candidatures
          </ButtonLink>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Description</h2>
          <p className="whitespace-pre-line text-sm text-slate-700">{job.description}</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Compétences requises</h2>
          <JobPostSkillsForm
            jobPostId={job.id}
            allSkills={(allSkills ?? []) as Skill[]}
            selectedSkillIds={(jobSkills ?? []).map((s) => s.skill_id)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Questions de candidature</h2>
          <p className="mb-3 text-sm text-slate-500">
            Posées à chaque candidat avant l&apos;envoi de sa candidature.
          </p>
          <JobPostQuestionsForm
            jobPostId={job.id}
            existingQuestions={(questions ?? []) as JobApplicationQuestion[]}
          />
        </CardContent>
      </Card>

      <Link href="/entreprise/offres" className="text-sm text-slate-500 hover:text-slate-800">
        ← Retour aux offres
      </Link>
    </div>
  );
}
