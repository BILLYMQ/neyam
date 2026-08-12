import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { EnrollmentStatusBadge } from "@/components/ui/status-badge";
import { PracticalAssessmentForm } from "@/components/admin/practical-assessment-form";
import { IssueCertificationButton } from "@/components/admin/issue-certification-button";
import { formatDate } from "@/lib/utils";
import type { Profile, TrainingCourse, TrainingEnrollment, Worker } from "@/types";

export const metadata: Metadata = { title: "Participants" };

interface EnrollmentWithWorker extends TrainingEnrollment {
  worker: Worker & { profile: Profile };
}

export default async function AdminCourseParticipantsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();

  const { data: courseData } = await supabase.from("training_courses").select("*").eq("id", id).single();
  if (!courseData) {
    notFound();
  }
  const course = courseData as TrainingCourse;

  const { data: enrollmentsData } = await supabase
    .from("training_enrollments")
    .select("*, worker:workers(*, profile:profiles!workers_profile_id_fkey(*))")
    .eq("course_id", id)
    .order("enrolled_at", { ascending: false });

  const enrollments = (enrollmentsData ?? []) as unknown as EnrollmentWithWorker[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Participants — {course.title}</h1>
        <p className="mt-1 text-sm text-slate-500">{enrollments.length} inscription(s)</p>
      </div>

      {enrollments.length === 0 ? (
        <EmptyState title="Aucun participant inscrit pour le moment." />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {enrollments.map((enrollment) => (
              <div key={enrollment.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {enrollment.worker.profile.first_name} {enrollment.worker.profile.last_name}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Inscrit le {formatDate(enrollment.enrolled_at)}
                    {enrollment.final_score !== null && ` · Score : ${enrollment.final_score}%`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <EnrollmentStatusBadge status={enrollment.status} />
                  {enrollment.status === "in_progress" && (
                    <PracticalAssessmentForm enrollmentId={enrollment.id} />
                  )}
                  {enrollment.status === "completed" &&
                    !enrollment.certified_at &&
                    course.certification_enabled &&
                    course.certification_id && (
                      <IssueCertificationButton
                        workerId={enrollment.worker_id}
                        certificationId={course.certification_id}
                      />
                    )}
                  {enrollment.certified_at && (
                    <span className="text-xs font-medium text-emerald-700">Certifié</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
