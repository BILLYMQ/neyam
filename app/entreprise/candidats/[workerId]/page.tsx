import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireCompanyContext } from "@/lib/auth/company";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  JobApplicationStatusBadge,
  JobInterviewStatusBadge,
  JobInvitationStatusBadge,
} from "@/components/ui/status-badge";
import { StartJobConversationButton } from "@/components/jobs/start-job-conversation-button";
import type {
  JobApplication,
  JobInterview,
  JobInvitation,
  JobPost,
  Profile,
  Worker,
  WorkerEducation,
  WorkerExperience,
  WorkerSkillWithSkill,
} from "@/types";

export const metadata: Metadata = { title: "Dossier candidat" };

export default async function CompanyCandidateDossierPage({
  params,
}: {
  params: Promise<{ workerId: string }>;
}) {
  const { workerId } = await params;
  const ctx = await requireCompanyContext();
  const supabase = await createClient();

  const { data: worker } = await supabase.from("workers").select("*").eq("id", workerId).maybeSingle();
  if (!worker) {
    notFound();
  }
  const workerRow = worker as Worker;

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name, last_name, city")
    .eq("id", workerRow.profile_id)
    .maybeSingle();

  const [
    { data: skills },
    { data: experiences },
    { data: education },
    { data: applications },
    { data: invitations },
  ] = await Promise.all([
    supabase.from("worker_skills").select("*, skill:skills(*)").eq("worker_id", workerId),
    supabase.from("worker_experiences").select("*").eq("worker_id", workerId).order("start_date", { ascending: false }),
    supabase.from("worker_education").select("*").eq("worker_id", workerId).order("start_year", { ascending: false }),
    supabase
      .from("job_applications")
      .select("*, job_post:job_posts!inner(id, title, company_id)")
      .eq("applicant_id", workerRow.profile_id)
      .eq("job_post.company_id", ctx.companyId),
    supabase
      .from("job_invitations")
      .select("*, job_post:job_posts!inner(id, title, company_id)")
      .eq("worker_id", workerId)
      .eq("job_post.company_id", ctx.companyId),
  ]);

  const skillList = (skills ?? []) as unknown as WorkerSkillWithSkill[];
  const experienceList = (experiences ?? []) as WorkerExperience[];
  const educationList = (education ?? []) as WorkerEducation[];
  const applicationList = (applications ?? []) as unknown as (JobApplication & {
    job_post: Pick<JobPost, "id" | "title">;
  })[];
  const invitationList = (invitations ?? []) as unknown as (JobInvitation & {
    job_post: Pick<JobPost, "id" | "title">;
  })[];

  const applicationIds = applicationList.map((a) => a.id);
  const { data: interviews } =
    applicationIds.length > 0
      ? await supabase.from("job_interviews").select("*").in("application_id", applicationIds)
      : { data: [] };
  const interviewList = (interviews ?? []) as JobInterview[];

  const profileRow = profile as Pick<Profile, "first_name" | "last_name" | "city"> | null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            {profileRow?.first_name} {profileRow?.last_name}
          </h1>
          {workerRow.professional_title && <p className="mt-1 text-sm text-slate-500">{workerRow.professional_title}</p>}
        </div>
        {applicationList[0] && (
          <StartJobConversationButton relatedType="job_application" relatedId={applicationList[0].id} label="Contacter" />
        )}
      </div>

      <Card>
        <CardContent className="space-y-3">
          {workerRow.bio && <p className="text-sm text-slate-700">{workerRow.bio}</p>}
          <dl className="grid grid-cols-2 gap-3 text-sm">
            {profileRow?.city && (
              <div>
                <dt className="text-xs text-slate-500">Ville</dt>
                <dd className="text-slate-900">{profileRow.city}</dd>
              </div>
            )}
            {workerRow.years_experience !== null && (
              <div>
                <dt className="text-xs text-slate-500">Expérience</dt>
                <dd className="text-slate-900">{workerRow.years_experience} an(s)</dd>
              </div>
            )}
          </dl>
          <div className="flex flex-wrap gap-2">
            {skillList.map((s) => (
              <Badge key={s.id} tone={s.is_primary ? "blue" : "slate"}>
                {s.skill.name}
              </Badge>
            ))}
          </div>
          <p className="text-xs text-slate-400">
            Document d&apos;identité, adresse exacte, revenus et litiges internes NEYAM ne sont jamais
            communiqués aux entreprises.
          </p>
        </CardContent>
      </Card>

      {experienceList.length > 0 && (
        <Card>
          <CardContent className="space-y-2">
            <h2 className="text-sm font-semibold text-slate-900">Expérience</h2>
            {experienceList.map((e) => (
              <div key={e.id}>
                <p className="text-sm font-medium text-slate-900">{e.job_title}</p>
                <p className="text-sm text-slate-600">{e.company_name}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {educationList.length > 0 && (
        <Card>
          <CardContent className="space-y-2">
            <h2 className="text-sm font-semibold text-slate-900">Formation</h2>
            {educationList.map((e) => (
              <div key={e.id}>
                <p className="text-sm font-medium text-slate-900">{e.qualification}</p>
                <p className="text-sm text-slate-600">{e.institution}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Candidatures chez vous</h2>
        {applicationList.length === 0 ? (
          <EmptyState title="Aucune candidature chez votre entreprise." />
        ) : (
          applicationList.map((a) => (
            <Card key={a.id}>
              <CardContent className="flex items-center justify-between">
                <p className="text-sm text-slate-800">{a.job_post?.title}</p>
                <JobApplicationStatusBadge status={a.status} />
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {invitationList.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Invitations envoyées</h2>
          {invitationList.map((i) => (
            <Card key={i.id}>
              <CardContent className="flex items-center justify-between">
                <p className="text-sm text-slate-800">{i.job_post?.title}</p>
                <JobInvitationStatusBadge status={i.status} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {interviewList.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Entretiens</h2>
          {interviewList.map((i) => (
            <Card key={i.id}>
              <CardContent className="flex items-center justify-between">
                <p className="text-sm text-slate-800">{new Date(i.scheduled_at).toLocaleString("fr-FR")}</p>
                <JobInterviewStatusBadge status={i.status} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
