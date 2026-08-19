import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/session";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/marketing/page-hero";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ApplyToJobButton } from "@/components/jobs/apply-to-job-button";
import { ReportJobPostButton } from "@/components/jobs/report-job-post-button";
import {
  EMPLOYMENT_TYPE_LABELS,
  SALARY_PERIOD_LABELS,
  WORKPLACE_TYPE_LABELS,
} from "@/lib/constants";
import type { Company, JobPost, ServiceCategory, Skill } from "@/types";

interface JobPostDetail extends JobPost {
  company: Company;
  category: ServiceCategory | null;
}

async function getJob(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("job_posts")
    .select("*, company:companies(*), category:service_categories(*)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  return data as unknown as JobPostDetail | null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJob(slug);
  return { title: job?.title ?? "Offre d'emploi" };
}

export default async function JobPostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const job = await getJob(slug);

  if (!job) {
    notFound();
  }

  const supabase = await createClient();
  const { data: skillRows } = await supabase
    .from("job_post_skills")
    .select("required, importance, minimum_years, skill:skills(*)")
    .eq("job_post_id", job.id);

  const skills = (skillRows ?? []) as unknown as { required: boolean; skill: Skill }[];

  const profile = await getCurrentProfile();
  let existingApplicationId: string | null = null;
  let hasWorkerProfile = false;

  if (profile?.role === "worker") {
    const { data: worker } = await supabase
      .from("workers")
      .select("id")
      .eq("profile_id", profile.id)
      .single();
    hasWorkerProfile = Boolean(worker);
    if (worker) {
      const { data: application } = await supabase
        .from("job_applications")
        .select("id, status")
        .eq("job_post_id", job.id)
        .eq("applicant_id", profile.id)
        .maybeSingle();
      existingApplicationId = application?.id ?? null;
    }
  }

  const deadlinePassed = job.application_deadline
    ? new Date(job.application_deadline) < new Date()
    : false;

  return (
    <>
      <PageHero
        eyebrow={job.company?.name ?? "NEYAM Emploi"}
        title={job.title}
        description={`${job.city ?? "Cameroun"} · ${EMPLOYMENT_TYPE_LABELS[job.employment_type]}`}
      />

      <section className="py-12">
        <Container className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardContent>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="blue">{EMPLOYMENT_TYPE_LABELS[job.employment_type]}</Badge>
                  <Badge tone="slate">{WORKPLACE_TYPE_LABELS[job.workplace_type]}</Badge>
                  {job.category && <Badge tone="slate">{job.category.name}</Badge>}
                </div>

                <dl className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-slate-500">Salaire</dt>
                    <dd className="mt-0.5 text-slate-900">
                      {job.salary_min || job.salary_max
                        ? `${(job.salary_min ?? job.salary_max)?.toLocaleString("fr-FR")}${
                            job.salary_max && job.salary_min ? ` – ${job.salary_max.toLocaleString("fr-FR")}` : ""
                          } ${job.currency} / ${SALARY_PERIOD_LABELS[job.salary_period]}`
                        : "Non précisé"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Postes disponibles</dt>
                    <dd className="mt-0.5 text-slate-900">{job.positions_available}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Expérience minimale</dt>
                    <dd className="mt-0.5 text-slate-900">
                      {job.experience_years_min ? `${job.experience_years_min} an(s)` : "Non précisée"}
                    </dd>
                  </div>
                  {job.education_level && (
                    <div>
                      <dt className="text-slate-500">Niveau d&apos;études</dt>
                      <dd className="mt-0.5 text-slate-900">{job.education_level}</dd>
                    </div>
                  )}
                  {job.application_deadline && (
                    <div>
                      <dt className="text-slate-500">Date limite</dt>
                      <dd className="mt-0.5 text-slate-900">
                        {new Date(job.application_deadline).toLocaleDateString("fr-FR")}
                      </dd>
                    </div>
                  )}
                  {job.expected_start_date && (
                    <div>
                      <dt className="text-slate-500">Début souhaité</dt>
                      <dd className="mt-0.5 text-slate-900">
                        {new Date(job.expected_start_date).toLocaleDateString("fr-FR")}
                      </dd>
                    </div>
                  )}
                </dl>

                <div className="mt-6">
                  <h2 className="text-sm font-semibold text-slate-900">Description du poste</h2>
                  <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{job.description}</p>
                </div>

                {job.responsibilities && (
                  <div className="mt-6">
                    <h2 className="text-sm font-semibold text-slate-900">Responsabilités</h2>
                    <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{job.responsibilities}</p>
                  </div>
                )}

                {skills.length > 0 && (
                  <div className="mt-6">
                    <h2 className="text-sm font-semibold text-slate-900">Compétences recherchées</h2>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {skills.map((s) => (
                        <Badge key={s.skill.id} tone={s.required ? "blue" : "slate"}>
                          {s.skill.name}
                          {s.required ? "" : " (atout)"}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <h2 className="text-sm font-semibold text-slate-900">À propos de {job.company?.name}</h2>
                {job.company?.description && (
                  <p className="mt-2 text-sm text-slate-600">{job.company.description}</p>
                )}
                <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                  {job.company?.industry && (
                    <div>
                      <dt className="text-slate-500">Secteur</dt>
                      <dd className="mt-0.5 text-slate-900">{job.company.industry}</dd>
                    </div>
                  )}
                  {job.company?.city && (
                    <div>
                      <dt className="text-slate-500">Ville</dt>
                      <dd className="mt-0.5 text-slate-900">{job.company.city}</dd>
                    </div>
                  )}
                </dl>
              </CardContent>
            </Card>
          </div>

          <Card className="h-fit">
            <CardContent className="space-y-4">
              <h2 className="text-sm font-semibold text-slate-900">Postuler</h2>

              {!profile ? (
                <div className="space-y-3">
                  <p className="text-sm text-slate-600">
                    Connectez-vous en tant que professionnel pour postuler à cette offre.
                  </p>
                  <ButtonLink href={`/connexion?next=/emplois/${job.slug}`} size="sm">
                    Se connecter
                  </ButtonLink>
                  <ButtonLink href="/inscription?role=worker" size="sm" variant="outline">
                    Créer un compte professionnel
                  </ButtonLink>
                </div>
              ) : profile.role !== "worker" || !hasWorkerProfile ? (
                <p className="text-sm text-slate-500">
                  Seuls les profils professionnels NEYAM peuvent postuler à une offre d&apos;emploi.
                </p>
              ) : deadlinePassed ? (
                <p className="text-sm text-slate-500">La date limite de candidature est dépassée.</p>
              ) : existingApplicationId ? (
                <div className="space-y-3">
                  <p className="text-sm text-slate-600">Vous avez déjà une candidature pour cette offre.</p>
                  <ButtonLink href={`/worker/candidatures/${existingApplicationId}`} size="sm">
                    Voir ma candidature
                  </ButtonLink>
                </div>
              ) : (
                <ApplyToJobButton jobPostId={job.id} />
              )}

              {profile && (
                <div className="border-t border-slate-100 pt-4">
                  <ReportJobPostButton jobPostId={job.id} />
                </div>
              )}
            </CardContent>
          </Card>
        </Container>
      </section>
    </>
  );
}
