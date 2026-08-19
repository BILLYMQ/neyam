import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireCompanyContext } from "@/lib/auth/company";
import { createClient } from "@/lib/supabase/server";
import { markApplicationViewedAction } from "@/lib/actions/jobs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  JobApplicationStatusBadge,
  JobInterviewStatusBadge,
  JobOfferStatusBadge,
} from "@/components/ui/status-badge";
import { ApplicationStatusActions } from "@/components/company/application-status-actions";
import { ScheduleInterviewForm } from "@/components/company/schedule-interview-form";
import { SendOfferForm } from "@/components/company/send-offer-form";
import { InterviewNotesForm } from "@/components/company/interview-notes-form";
import { StartJobConversationButton } from "@/components/jobs/start-job-conversation-button";
import { CandidateDocumentViewRow } from "@/components/company/candidate-document-view-row";
import { EMPLOYMENT_TYPE_LABELS, JOB_INTERVIEW_TYPE_LABELS } from "@/lib/constants";
import type {
  CandidateDocument,
  Company,
  JobApplication,
  JobApplicationAnswer,
  JobApplicationQuestion,
  JobInterview,
  JobInterviewNote,
  JobOffer,
  JobPost,
  Profile,
  Worker,
  WorkerEducation,
  WorkerExperience,
  WorkerSkillWithSkill,
} from "@/types";

export const metadata: Metadata = { title: "Candidature" };

interface ApplicationDetail extends JobApplication {
  job_post: JobPost & { company: Company };
  applicant: Profile;
}

export default async function EntrepriseApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireCompanyContext();
  const supabase = await createClient();

  const { data } = await supabase
    .from("job_applications")
    .select("*, job_post:job_posts(*, company:companies(*)), applicant:profiles(*)")
    .eq("id", id)
    .maybeSingle();

  if (!data) {
    notFound();
  }

  const application = data as unknown as ApplicationDetail;

  await markApplicationViewedAction(application.id).catch(() => undefined);

  const { data: worker } = await supabase
    .from("workers")
    .select("*")
    .eq("profile_id", application.applicant_id)
    .maybeSingle();

  const workerRow = worker as Worker | null;

  const [
    { data: skills },
    { data: experiences },
    { data: education },
    { data: questions },
    { data: answers },
    { data: interviews },
    { data: offers },
  ] = await Promise.all([
    workerRow
      ? supabase.from("worker_skills").select("*, skill:skills(*)").eq("worker_id", workerRow.id)
      : Promise.resolve({ data: [] }),
    workerRow
      ? supabase.from("worker_experiences").select("*").eq("worker_id", workerRow.id).order("start_date", { ascending: false })
      : Promise.resolve({ data: [] }),
    workerRow
      ? supabase.from("worker_education").select("*").eq("worker_id", workerRow.id).order("start_year", { ascending: false })
      : Promise.resolve({ data: [] }),
    supabase.from("job_application_questions").select("*").eq("job_post_id", application.job_post_id).order("position"),
    supabase.from("job_application_answers").select("*").eq("application_id", application.id),
    supabase.from("job_interviews").select("*").eq("application_id", application.id).order("scheduled_at", { ascending: false }),
    supabase.from("job_offers").select("*").eq("application_id", application.id).order("created_at", { ascending: false }),
  ]);

  const { data: attachedDocuments } = await supabase
    .from("job_application_documents")
    .select("id, role, snapshot_file_name, document:candidate_documents(id, document_type, storage_path, label, file_name)")
    .eq("application_id", application.id);

  const skillList = (skills ?? []) as unknown as WorkerSkillWithSkill[];
  const experienceList = (experiences ?? []) as WorkerExperience[];
  const educationList = (education ?? []) as WorkerEducation[];
  const questionList = (questions ?? []) as JobApplicationQuestion[];
  const answerList = (answers ?? []) as JobApplicationAnswer[];
  const interviewList = (interviews ?? []) as JobInterview[];
  const offerList = (offers ?? []) as JobOffer[];
  const documentList = (attachedDocuments ?? []) as unknown as {
    id: string;
    role: string;
    snapshot_file_name: string | null;
    document: {
      id: string;
      document_type: CandidateDocument["document_type"];
      storage_path: string;
      label: string | null;
      file_name: string | null;
    } | null;
  }[];

  const interviewIds = interviewList.map((i) => i.id);
  const { data: interviewNotes } =
    interviewIds.length > 0
      ? await supabase.from("job_interview_notes").select("*").in("interview_id", interviewIds)
      : { data: [] };
  const notesByInterview = new Map(
    ((interviewNotes ?? []) as JobInterviewNote[]).map((n) => [n.interview_id, n]),
  );

  const canScheduleInterview = ["shortlisted", "interview", "finalist"].includes(application.status);
  const canSendOffer = ["shortlisted", "interview", "finalist"].includes(application.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            {application.applicant?.first_name} {application.applicant?.last_name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Candidature pour : {application.job_post?.title}
          </p>
          {application.application_number && (
            <p className="mt-1 text-xs text-slate-400">{application.application_number}</p>
          )}
        </div>
        <JobApplicationStatusBadge status={application.status} />
      </div>

      <Card>
        <CardContent className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Décision</h2>
          <ApplicationStatusActions applicationId={application.id} status={application.status} />
          <div className="border-t border-slate-100 pt-3">
            <StartJobConversationButton relatedType="job_application" relatedId={application.id} label="Contacter le candidat" />
          </div>
        </CardContent>
      </Card>

      {workerRow && (
        <Card>
          <CardContent className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Profil professionnel</h2>
            {workerRow.professional_title && (
              <p className="text-sm text-slate-700">{workerRow.professional_title}</p>
            )}
            {workerRow.bio && <p className="text-sm text-slate-600">{workerRow.bio}</p>}
            {workerRow.years_experience !== null && (
              <p className="text-sm text-slate-600">{workerRow.years_experience} an(s) d&apos;expérience</p>
            )}
            <div className="flex flex-wrap gap-2">
              {skillList.map((s) => (
                <Badge key={s.id} tone={s.is_primary ? "blue" : "slate"}>
                  {s.skill.name}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {experienceList.length > 0 && (
        <Card>
          <CardContent className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Expérience</h2>
            {experienceList.map((exp) => (
              <div key={exp.id}>
                <p className="text-sm font-medium text-slate-900">{exp.job_title}</p>
                <p className="text-sm text-slate-600">{exp.company_name}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {educationList.length > 0 && (
        <Card>
          <CardContent className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Formation</h2>
            {educationList.map((edu) => (
              <div key={edu.id}>
                <p className="text-sm font-medium text-slate-900">{edu.qualification}</p>
                <p className="text-sm text-slate-600">{edu.institution}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="space-y-4">
          {application.cover_message && (
            <div>
              <p className="text-sm font-semibold text-slate-900">Message de motivation</p>
              <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{application.cover_message}</p>
            </div>
          )}
          {answerList.length > 0 && (
            <div className="space-y-3 border-t border-slate-100 pt-4">
              <p className="text-sm font-semibold text-slate-900">Réponses aux questions</p>
              {questionList.map((q) => {
                const answer = answerList.find((a) => a.question_id === q.id);
                if (!answer) return null;
                return (
                  <div key={q.id}>
                    <p className="text-xs text-slate-500">{q.question}</p>
                    <p className="text-sm text-slate-800">{answer.answer_text ?? answer.answer_number}</p>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {documentList.length > 0 && (
        <Card>
          <CardContent className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Documents joints</h2>
            {documentList.map((d) =>
              d.document ? (
                <CandidateDocumentViewRow
                  key={d.id}
                  documentId={d.document.id}
                  storagePath={d.document.storage_path}
                  documentType={d.document.document_type}
                  label={d.document.label || d.document.file_name || d.snapshot_file_name || "Document"}
                />
              ) : null,
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Entretiens</h2>
            {canScheduleInterview && <ScheduleInterviewForm applicationId={application.id} />}
          </div>
          {interviewList.map((interview) => (
            <div key={interview.id} className="space-y-2 rounded-lg border border-slate-100 p-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-900">
                  {JOB_INTERVIEW_TYPE_LABELS[interview.interview_type]} —{" "}
                  {new Date(interview.scheduled_at).toLocaleString("fr-FR")}
                </p>
                <JobInterviewStatusBadge status={interview.status} />
              </div>
              <InterviewNotesForm
                interviewId={interview.id}
                initialNotes={notesByInterview.get(interview.id)?.notes ?? ""}
                isCompleted={interview.status === "completed"}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Offre d&apos;embauche</h2>
            {canSendOffer && offerList.every((o) => o.status !== "sent") && (
              <SendOfferForm applicationId={application.id} />
            )}
          </div>
          {offerList.map((offer) => (
            <div key={offer.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
              <p className="text-sm text-slate-800">
                {offer.salary.toLocaleString("fr-FR")} {offer.currency} —{" "}
                {EMPLOYMENT_TYPE_LABELS[offer.employment_type]}
              </p>
              <JobOfferStatusBadge status={offer.status} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
