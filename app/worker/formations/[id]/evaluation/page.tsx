import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { StartExamButton } from "@/components/worker/start-exam-button";
import { ExamForm } from "@/components/worker/exam-form";
import { formatDate } from "@/lib/utils";
import type { TrainingAssessment, TrainingAttempt, TrainingEnrollment } from "@/types";

export const metadata: Metadata = { title: "Examen" };

export default async function WorkerEvaluationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ assessment?: string }>;
}) {
  const profile = await requireRole("worker", "/worker/formations");
  const { id } = await params;
  const { assessment: assessmentId } = await searchParams;
  const supabase = await createClient();

  if (!assessmentId) {
    notFound();
  }

  const { data: worker } = await supabase.from("workers").select("id").eq("profile_id", profile.id).single();
  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const { data: enrollmentData } = await supabase
    .from("training_enrollments")
    .select("*")
    .eq("id", id)
    .eq("worker_id", worker.id)
    .single();

  if (!enrollmentData) {
    notFound();
  }
  const enrollment = enrollmentData as TrainingEnrollment;

  const { data: assessmentData } = await supabase
    .from("training_assessments")
    .select("*")
    .eq("id", assessmentId)
    .eq("course_id", enrollment.course_id)
    .single();

  if (!assessmentData) {
    notFound();
  }
  const assessment = assessmentData as TrainingAssessment;

  const { data: attemptsData } = await supabase
    .from("training_attempts")
    .select("*")
    .eq("enrollment_id", id)
    .eq("assessment_id", assessmentId)
    .order("attempt_number", { ascending: false });

  const attempts = (attemptsData ?? []) as TrainingAttempt[];
  const latestAttempt = attempts[0];
  const hasOpenAttempt = latestAttempt && latestAttempt.submitted_at === null;
  const attemptsRemaining = attempts.length < assessment.max_attempts;
  const alreadyPassed = attempts.some((a) => a.passed);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">{assessment.title}</h1>
        <p className="mt-1 text-sm text-slate-500">
          Score minimum requis : {assessment.passing_score}% · {assessment.max_attempts} tentative(s) maximum
        </p>
      </div>

      {attempts.length > 0 && (
        <Card>
          <CardContent>
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Historique des tentatives</h2>
            <div className="space-y-2">
              {attempts.map((attempt) => (
                <div key={attempt.id} className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">
                    Tentative {attempt.attempt_number} —{" "}
                    {attempt.submitted_at ? formatDate(attempt.submitted_at) : "en cours"}
                  </span>
                  <span className={attempt.passed ? "font-medium text-emerald-600" : "font-medium text-slate-700"}>
                    {attempt.score !== null ? `${attempt.score}%` : "—"}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {hasOpenAttempt ? (
        <ExamForm attemptId={latestAttempt.id} assessmentId={assessmentId} />
      ) : alreadyPassed ? (
        <Card>
          <CardContent>
            <p className="text-sm font-medium text-emerald-700">
              Vous avez déjà réussi cet examen. Aucune nouvelle tentative n&apos;est nécessaire.
            </p>
          </CardContent>
        </Card>
      ) : attemptsRemaining ? (
        <StartExamButton assessmentId={assessmentId} />
      ) : (
        <Card>
          <CardContent>
            <p className="text-sm font-medium text-red-600">
              Vous avez atteint le nombre maximal de tentatives pour cet examen.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
