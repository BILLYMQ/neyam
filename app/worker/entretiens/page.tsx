import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { JobInterviewStatusBadge } from "@/components/ui/status-badge";
import { RespondToInterviewButtons } from "@/components/jobs/respond-to-interview-buttons";
import { JOB_INTERVIEW_TYPE_LABELS } from "@/lib/constants";
import type { Company, JobApplication, JobInterview, JobPost } from "@/types";

export const metadata: Metadata = { title: "Mes entretiens" };

interface InterviewWithApplication extends JobInterview {
  application: JobApplication & { job_post: JobPost & { company: Pick<Company, "name"> } };
}

export default async function WorkerInterviewsPage() {
  const profile = await requireRole("worker", "/worker/entretiens");
  const supabase = await createClient();

  const { data } = await supabase
    .from("job_interviews")
    .select("*, application:job_applications!inner(*, job_post:job_posts(*, company:companies(name)))")
    .eq("application.applicant_id", profile.id)
    .order("scheduled_at", { ascending: false });

  const interviews = (data ?? []) as unknown as InterviewWithApplication[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Mes entretiens</h1>
        <p className="mt-1 text-sm text-slate-500">Entretiens proposés par les entreprises pour vos candidatures.</p>
      </div>

      {interviews.length === 0 ? (
        <EmptyState title="Aucun entretien pour le moment." />
      ) : (
        <div className="space-y-3">
          {interviews.map((interview) => (
            <Card key={interview.id}>
              <CardContent className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Link
                      href={`/worker/candidatures/${interview.application_id}`}
                      className="text-sm font-semibold text-slate-900 hover:text-brand-700"
                    >
                      {interview.application?.job_post?.title}
                    </Link>
                    <p className="text-sm text-slate-500">{interview.application?.job_post?.company?.name}</p>
                  </div>
                  <JobInterviewStatusBadge status={interview.status} />
                </div>
                <p className="text-sm text-slate-700">
                  {JOB_INTERVIEW_TYPE_LABELS[interview.interview_type]} —{" "}
                  {new Date(interview.scheduled_at).toLocaleString("fr-FR")}
                </p>
                {interview.location && <p className="text-sm text-slate-600">Lieu : {interview.location}</p>}
                {interview.meeting_url && (
                  <p className="text-sm text-slate-600">
                    Lien :{" "}
                    <a href={interview.meeting_url} className="text-brand-600 hover:underline" target="_blank" rel="noreferrer">
                      {interview.meeting_url}
                    </a>
                  </p>
                )}
                {interview.status === "proposed" && <RespondToInterviewButtons interviewId={interview.id} />}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
