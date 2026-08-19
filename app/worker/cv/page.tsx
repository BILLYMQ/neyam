import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { AddExperienceForm } from "@/components/jobs/add-experience-form";
import { AddEducationForm } from "@/components/jobs/add-education-form";
import { RemoveCvEntryButton } from "@/components/jobs/remove-cv-entry-button";
import { removeWorkerExperienceAction, removeWorkerEducationAction } from "@/lib/actions/jobs";
import { ButtonLink } from "@/components/ui/button";
import { PrintButton } from "@/components/ui/print-button";
import { CvPublicLinkSection } from "@/components/jobs/cv-public-link-section";
import { getSiteUrl } from "@/lib/site-url";
import type { Worker, WorkerCvPublicLink, WorkerEducation, WorkerExperience, WorkerSkillWithSkill } from "@/types";

export const metadata: Metadata = { title: "Mon CV NEYAM" };

function formatPeriod(start: string, end: string | null, current: boolean): string {
  const startYear = new Date(start).getFullYear();
  if (current) return `${startYear} — Aujourd'hui`;
  if (!end) return `${startYear}`;
  return `${startYear} — ${new Date(end).getFullYear()}`;
}

export default async function WorkerCvPage() {
  const profile = await requireRole("worker", "/worker/cv");
  const supabase = await createClient();

  const { data: worker } = await supabase
    .from("workers")
    .select("*")
    .eq("profile_id", profile.id)
    .single();

  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const workerRow = worker as Worker;

  const [{ data: experiences }, { data: education }, { data: skills }, { data: cvLink }, siteUrl] = await Promise.all([
    supabase
      .from("worker_experiences")
      .select("*")
      .eq("worker_id", workerRow.id)
      .order("start_date", { ascending: false }),
    supabase
      .from("worker_education")
      .select("*")
      .eq("worker_id", workerRow.id)
      .order("start_year", { ascending: false }),
    supabase
      .from("worker_skills")
      .select("*, skill:skills(*)")
      .eq("worker_id", workerRow.id),
    supabase.from("worker_cv_public_links").select("*").eq("worker_id", workerRow.id).maybeSingle(),
    getSiteUrl(),
  ]);

  const experienceList = (experiences ?? []) as WorkerExperience[];
  const educationList = (education ?? []) as WorkerEducation[];
  const skillList = (skills ?? []) as unknown as WorkerSkillWithSkill[];
  const cvLinkRow = cvLink as WorkerCvPublicLink | null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Mon CV NEYAM</h1>
          <p className="mt-1 text-sm text-slate-500">
            Construit à partir de votre profil, vos compétences, certifications, expériences et
            diplômes. Utilisé pour vos candidatures aux offres d&apos;emploi.
          </p>
        </div>
        <div className="flex gap-2">
          <PrintButton />
          <ButtonLink href="/worker/preferences-emploi" variant="outline" size="sm">
            Préférences d&apos;emploi
          </ButtonLink>
        </div>
      </div>

      <Card className="print:border-0 print:shadow-none">
        <CardContent>
          <h2 className="text-sm font-semibold text-slate-900">Profil</h2>
          <p className="mt-2 text-sm text-slate-700">
            {profile.first_name} {profile.last_name}
            {workerRow.professional_title && ` — ${workerRow.professional_title}`}
          </p>
          {workerRow.bio && <p className="mt-1 text-sm text-slate-600">{workerRow.bio}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {skillList.map((s) => (
              <Badge key={s.id} tone={s.is_primary ? "blue" : "slate"}>
                {s.skill.name}
              </Badge>
            ))}
          </div>
          {skillList.length === 0 && (
            <p className="mt-2 text-sm text-slate-500">
              Aucune compétence déclarée —{" "}
              <ButtonLink href="/worker/competences" variant="ghost" size="sm" className="px-0 underline">
                ajoutez-en
              </ButtonLink>
              .
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-900">Expérience professionnelle</h2>
          {experienceList.length === 0 ? (
            <EmptyState title="Aucune expérience ajoutée." />
          ) : (
            experienceList.map((exp) => (
              <Card key={exp.id}>
                <CardContent className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{exp.job_title}</p>
                    <p className="text-sm text-slate-600">{exp.company_name}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatPeriod(exp.start_date, exp.end_date, exp.currently_working)}
                      {exp.city && ` · ${exp.city}`}
                    </p>
                    {exp.description && <p className="mt-2 text-sm text-slate-700">{exp.description}</p>}
                    {exp.reference_available && (
                      <Badge tone="green" className="mt-2">
                        Référence disponible
                      </Badge>
                    )}
                  </div>
                  <RemoveCvEntryButton action={() => removeWorkerExperienceAction(exp.id)} />
                </CardContent>
              </Card>
            ))
          )}
        </div>
        <Card className="h-fit">
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Ajouter une expérience</h2>
            <div className="mt-4">
              <AddExperienceForm />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-900">Formation</h2>
          {educationList.length === 0 ? (
            <EmptyState title="Aucun diplôme ajouté." />
          ) : (
            educationList.map((edu) => (
              <Card key={edu.id}>
                <CardContent className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{edu.qualification}</p>
                    <p className="text-sm text-slate-600">{edu.institution}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {edu.start_year ?? ""}
                      {edu.end_year ? ` — ${edu.end_year}` : ""}
                      {edu.field_of_study && ` · ${edu.field_of_study}`}
                    </p>
                    {edu.description && <p className="mt-2 text-sm text-slate-700">{edu.description}</p>}
                  </div>
                  <RemoveCvEntryButton action={() => removeWorkerEducationAction(edu.id)} />
                </CardContent>
              </Card>
            ))
          )}
        </div>
        <Card className="h-fit">
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Ajouter un diplôme</h2>
            <div className="mt-4">
              <AddEducationForm />
            </div>
          </CardContent>
        </Card>
      </div>

      <CvPublicLinkSection enabled={cvLinkRow?.enabled ?? false} token={cvLinkRow?.token ?? null} siteUrl={siteUrl} />
    </div>
  );
}
