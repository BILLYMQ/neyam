import type { Metadata } from "next";
import Link from "next/link";
import { requireCompanyContext } from "@/lib/auth/company";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { JobInterviewStatusBadge } from "@/components/ui/status-badge";
import { InterviewNotesForm } from "@/components/company/interview-notes-form";
import { JOB_INTERVIEW_TYPE_LABELS } from "@/lib/constants";
import type { JobApplication, JobInterview, JobInterviewNote, JobPost, Profile } from "@/types";

export const metadata: Metadata = { title: "Entretiens" };

interface InterviewRow extends JobInterview {
  application: JobApplication & {
    job_post: Pick<JobPost, "title" | "company_id">;
    applicant: Pick<Profile, "first_name" | "last_name">;
  };
}

export default async function EntrepriseInterviewsPage() {
  const ctx = await requireCompanyContext();
  const supabase = await createClient();

  const { data } = await supabase
    .from("job_interviews")
    .select(
      "*, application:job_applications!inner(*, job_post:job_posts!inner(title, company_id), applicant:profiles(first_name, last_name))",
    )
    .eq("application.job_post.company_id", ctx.companyId)
    .order("scheduled_at", { ascending: false });

  const interviews = (data ?? []) as unknown as InterviewRow[];

  const { data: notes } =
    interviews.length > 0
      ? await supabase
          .from("job_interview_notes")
          .select("*")
          .in("interview_id", interviews.map((i) => i.id))
      : { data: [] };

  const notesByInterview = new Map(((notes ?? []) as JobInterviewNote[]).map((n) => [n.interview_id, n]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Entretiens</h1>
        <p className="mt-1 text-sm text-slate-500">Tous les entretiens planifiés pour vos offres.</p>
      </div>

      {interviews.length === 0 ? (
        <EmptyState title="Aucun entretien planifié." />
      ) : (
        <div className="space-y-3">
          {interviews.map((interview) => (
            <Card key={interview.id}>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Link
                      href={`/entreprise/candidatures/${interview.application_id}`}
                      className="text-sm font-semibold text-slate-900 hover:text-brand-700"
                    >
                      {interview.application?.applicant?.first_name}{" "}
                      {interview.application?.applicant?.last_name}
                    </Link>
                    <p className="text-sm text-slate-500">{interview.application?.job_post?.title}</p>
                  </div>
                  <JobInterviewStatusBadge status={interview.status} />
                </div>
                <p className="text-sm text-slate-700">
                  {JOB_INTERVIEW_TYPE_LABELS[interview.interview_type]} —{" "}
                  {new Date(interview.scheduled_at).toLocaleString("fr-FR")}
                </p>
                <InterviewNotesForm
                  interviewId={interview.id}
                  initialNotes={notesByInterview.get(interview.id)?.notes ?? ""}
                  isCompleted={interview.status === "completed"}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
