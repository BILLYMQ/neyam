import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { EnrollmentStatusBadge } from "@/components/ui/status-badge";
import { Progress } from "@/components/ui/progress";
import type { TrainingCourse, TrainingEnrollment, TrainingModule, TrainingProgress as TrainingProgressRow } from "@/types";

export const metadata: Metadata = { title: "Formations" };

interface EnrollmentWithCourse extends TrainingEnrollment {
  course: TrainingCourse;
}

export default async function WorkerFormationsPage() {
  const profile = await requireRole("worker", "/worker/formations");
  const supabase = await createClient();

  const { data: worker } = await supabase.from("workers").select("id").eq("profile_id", profile.id).single();
  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const { data: enrollmentsData } = await supabase
    .from("training_enrollments")
    .select("*, course:training_courses(*)")
    .eq("worker_id", worker.id)
    .order("enrolled_at", { ascending: false });

  const enrollments = (enrollmentsData ?? []) as unknown as EnrollmentWithCourse[];

  const enrollmentIds = enrollments.map((e) => e.id);
  const progressByEnrollment = new Map<string, { done: number; total: number }>();

  if (enrollmentIds.length > 0) {
    const courseIds = [...new Set(enrollments.map((e) => e.course_id))];
    const [{ data: modulesData }, { data: progressData }] = await Promise.all([
      supabase.from("training_modules").select("*").in("course_id", courseIds).eq("is_required", true),
      supabase.from("training_progress").select("*").in("enrollment_id", enrollmentIds),
    ]);

    const modules = (modulesData ?? []) as TrainingModule[];
    const progressRows = (progressData ?? []) as TrainingProgressRow[];

    for (const enrollment of enrollments) {
      const totalRequired = modules.filter((m) => m.course_id === enrollment.course_id).length;
      const doneCount = progressRows.filter(
        (p) => p.enrollment_id === enrollment.id && p.status === "completed",
      ).length;
      progressByEnrollment.set(enrollment.id, { done: doneCount, total: totalRequired });
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Formations</h1>
          <p className="mt-1 text-sm text-slate-500">NEYAM Academy — suivez vos formations et votre progression.</p>
        </div>
        <ButtonLink href="/formations" variant="outline" size="sm">
          Voir toutes les formations
        </ButtonLink>
      </div>

      {enrollments.length === 0 ? (
        <EmptyState
          title="Aucune formation en cours."
          description="Consultez le catalogue NEYAM Academy pour vous inscrire à une formation."
          action={<ButtonLink href="/formations">Voir les formations</ButtonLink>}
        />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {enrollments.map((enrollment) => {
              const progress = progressByEnrollment.get(enrollment.id) ?? { done: 0, total: 0 };
              const percent = progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;
              return (
                <Link
                  key={enrollment.id}
                  href={`/worker/formations/${enrollment.id}`}
                  className="block px-5 py-4 hover:bg-slate-50 sm:px-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900">{enrollment.course.title}</p>
                    <EnrollmentStatusBadge status={enrollment.status} />
                  </div>
                  {progress.total > 0 && (
                    <div className="mt-3 flex items-center gap-3">
                      <Progress value={percent} className="max-w-xs" />
                      <span className="text-xs text-slate-500">{percent}%</span>
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
