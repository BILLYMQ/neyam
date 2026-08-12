import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import {
  EnrollmentStatusBadge,
  PracticalStatusBadge,
  TrainingProgressStatusBadge,
} from "@/components/ui/status-badge";
import { Progress } from "@/components/ui/progress";
import { ModuleProgressToggle } from "@/components/worker/module-progress-toggle";
import type {
  PracticalAssessment,
  TrainingAssessment,
  TrainingCourse,
  TrainingEnrollment,
  TrainingModule,
  TrainingProgress as TrainingProgressRow,
} from "@/types";

export const metadata: Metadata = { title: "Détail de la formation" };

interface EnrollmentWithCourse extends TrainingEnrollment {
  course: TrainingCourse;
}

export default async function WorkerFormationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireRole("worker", "/worker/formations");
  const { id } = await params;
  const supabase = await createClient();

  const { data: worker } = await supabase.from("workers").select("id").eq("profile_id", profile.id).single();
  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const { data: enrollmentData } = await supabase
    .from("training_enrollments")
    .select("*, course:training_courses(*)")
    .eq("id", id)
    .eq("worker_id", worker.id)
    .single();

  if (!enrollmentData) {
    notFound();
  }

  const enrollment = enrollmentData as unknown as EnrollmentWithCourse;

  const [{ data: modulesData }, { data: progressData }, { data: assessmentsData }, { data: practicalData }] =
    await Promise.all([
      supabase.from("training_modules").select("*").eq("course_id", enrollment.course_id).order("position"),
      supabase.from("training_progress").select("*").eq("enrollment_id", id),
      supabase.from("training_assessments").select("*").eq("course_id", enrollment.course_id),
      supabase
        .from("practical_assessments")
        .select("*")
        .eq("enrollment_id", id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

  const modules = (modulesData ?? []) as TrainingModule[];
  const progressRows = (progressData ?? []) as TrainingProgressRow[];
  const assessments = (assessmentsData ?? []) as TrainingAssessment[];
  const practical = practicalData as PracticalAssessment | null;

  const progressByModule = new Map(progressRows.map((p) => [p.module_id, p]));
  const requiredModules = modules.filter((m) => m.is_required);
  const completedCount = requiredModules.filter(
    (m) => progressByModule.get(m.id)?.status === "completed",
  ).length;
  const percent = requiredModules.length > 0 ? Math.round((completedCount / requiredModules.length) * 100) : 0;

  const isTerminal = ["completed", "failed", "cancelled"].includes(enrollment.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{enrollment.course.title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Inscrit le {new Date(enrollment.enrolled_at).toLocaleDateString("fr-FR")}
          </p>
        </div>
        <EnrollmentStatusBadge status={enrollment.status} />
      </div>

      <Card>
        <CardContent>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Progression des modules</h2>
            <span className="text-xs text-slate-500">
              {completedCount}/{requiredModules.length}
            </span>
          </div>
          <Progress value={percent} className="mt-3" />
        </CardContent>
      </Card>

      <Card>
        <div className="divide-y divide-slate-100">
          {modules.map((module) => {
            const moduleProgress = progressByModule.get(module.id);
            return (
              <div key={module.id} className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">{module.title}</p>
                  {module.description && <p className="mt-0.5 text-xs text-slate-500">{module.description}</p>}
                  {module.content && <p className="mt-2 text-sm text-slate-700">{module.content}</p>}
                </div>
                <div className="flex flex-none items-center gap-3">
                  <TrainingProgressStatusBadge status={moduleProgress?.status ?? "not_started"} />
                  <ModuleProgressToggle
                    enrollmentId={id}
                    moduleId={module.id}
                    status={moduleProgress?.status ?? "not_started"}
                    disabled={isTerminal}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {assessments.length > 0 && (
        <Card>
          <CardContent>
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Examen</h2>
            {assessments.map((assessment) => (
              <div key={assessment.id} className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-900">{assessment.title}</p>
                  <p className="text-xs text-slate-500">
                    Score minimum : {assessment.passing_score}% · {assessment.max_attempts} tentative(s) max
                  </p>
                </div>
                {!isTerminal && percent === 100 && (
                  <ButtonLink href={`/worker/formations/${id}/evaluation?assessment=${assessment.id}`} size="sm">
                    Passer l&apos;examen
                  </ButtonLink>
                )}
              </div>
            ))}
            {enrollment.final_score !== null && (
              <p className="mt-3 text-sm text-slate-600">
                Meilleur score obtenu : <span className="font-semibold">{enrollment.final_score}%</span>
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {practical && (
        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Évaluation pratique</h2>
              <PracticalStatusBadge status={practical.status} />
            </div>
            {practical.notes && <p className="mt-2 text-sm text-slate-600">{practical.notes}</p>}
          </CardContent>
        </Card>
      )}

      {enrollment.certified_at && (
        <Card>
          <CardContent>
            <p className="text-sm text-emerald-700">
              Formation certifiée le {new Date(enrollment.certified_at).toLocaleDateString("fr-FR")}.{" "}
              <Link href="/worker/certifications" className="font-medium underline">
                Voir mes certifications
              </Link>
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
