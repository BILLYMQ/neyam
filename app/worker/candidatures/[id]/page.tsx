import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import {
  JobApplicationStatusBadge,
  JobInterviewStatusBadge,
  JobOfferStatusBadge,
} from "@/components/ui/status-badge";
import { ApplicationDraftForm } from "@/components/jobs/application-draft-form";
import { WithdrawApplicationButton } from "@/components/jobs/withdraw-application-button";
import { RespondToInterviewButtons } from "@/components/jobs/respond-to-interview-buttons";
import { RespondToOfferButtons } from "@/components/jobs/respond-to-offer-buttons";
import { EMPLOYMENT_TYPE_LABELS, JOB_INTERVIEW_TYPE_LABELS } from "@/lib/constants";
import type {
  Company,
  JobApplication,
  JobApplicationAnswer,
  JobApplicationQuestion,
  JobInterview,
  JobOffer,
  JobPost,
} from "@/types";

export const metadata: Metadata = { title: "Ma candidature" };

interface ApplicationDetail extends JobApplication {
  job_post: JobPost & { company: Company };
}

export default async function WorkerApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await requireRole("worker", `/worker/candidatures/${id}`);
  const supabase = await createClient();

  const { data } = await supabase
    .from("job_applications")
    .select("*, job_post:job_posts(*, company:companies(*))")
    .eq("id", id)
    .eq("applicant_id", profile.id)
    .maybeSingle();

  if (!data) {
    notFound();
  }

  const application = data as unknown as ApplicationDetail;

  const [{ data: questions }, { data: answers }, { data: interviews }, { data: offers }] = await Promise.all([
    supabase
      .from("job_application_questions")
      .select("*")
      .eq("job_post_id", application.job_post_id)
      .order("position"),
    supabase.from("job_application_answers").select("*").eq("application_id", application.id),
    supabase
      .from("job_interviews")
      .select("*")
      .eq("application_id", application.id)
      .order("scheduled_at", { ascending: false }),
    supabase.from("job_offers").select("*").eq("application_id", application.id).order("created_at", { ascending: false }),
  ]);

  const questionList = (questions ?? []) as JobApplicationQuestion[];
  const answerList = (answers ?? []) as JobApplicationAnswer[];
  const interviewList = (interviews ?? []) as JobInterview[];
  const offerList = (offers ?? []) as JobOffer[];

  const canWithdraw = !["hired", "withdrawn"].includes(application.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{application.job_post?.title}</h1>
          <p className="mt-1 text-sm text-slate-500">{application.job_post?.company?.name}</p>
          {application.application_number && (
            <p className="mt-1 text-xs text-slate-400">{application.application_number}</p>
          )}
        </div>
        <JobApplicationStatusBadge status={application.status} />
      </div>

      {application.status === "draft" ? (
        <Card>
          <CardContent>
            <ApplicationDraftForm
              applicationId={application.id}
              initialCoverMessage={application.cover_message ?? ""}
              initialSalaryExpectation={application.salary_expectation}
              initialAvailableFrom={application.available_from ?? ""}
              questions={questionList}
              existingAnswers={answerList}
            />
          </CardContent>
        </Card>
      ) : (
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
                <p className="text-sm font-semibold text-slate-900">Vos réponses</p>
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
            {canWithdraw && (
              <div className="border-t border-slate-100 pt-4">
                <WithdrawApplicationButton applicationId={application.id} />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {interviewList.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Entretiens</h2>
          {interviewList.map((interview) => (
            <Card key={interview.id}>
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-900">
                    {JOB_INTERVIEW_TYPE_LABELS[interview.interview_type]} —{" "}
                    {new Date(interview.scheduled_at).toLocaleString("fr-FR")}
                  </p>
                  <JobInterviewStatusBadge status={interview.status} />
                </div>
                {interview.location && <p className="text-sm text-slate-600">Lieu : {interview.location}</p>}
                {interview.meeting_url && (
                  <p className="text-sm text-slate-600">
                    Lien :{" "}
                    <a href={interview.meeting_url} className="text-brand-600 hover:underline" target="_blank" rel="noreferrer">
                      {interview.meeting_url}
                    </a>
                  </p>
                )}
                {interview.status === "proposed" && (
                  <RespondToInterviewButtons interviewId={interview.id} />
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {offerList.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Offres d&apos;embauche</h2>
          {offerList.map((offer) => (
            <Card key={offer.id}>
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-900">
                    {offer.salary.toLocaleString("fr-FR")} {offer.currency} —{" "}
                    {EMPLOYMENT_TYPE_LABELS[offer.employment_type]}
                  </p>
                  <JobOfferStatusBadge status={offer.status} />
                </div>
                {offer.start_date && (
                  <p className="text-sm text-slate-600">
                    Début : {new Date(offer.start_date).toLocaleDateString("fr-FR")}
                  </p>
                )}
                {offer.message && <p className="text-sm text-slate-700">{offer.message}</p>}
                {offer.status === "sent" && <RespondToOfferButtons offerId={offer.id} />}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
