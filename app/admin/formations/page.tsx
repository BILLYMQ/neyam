import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CourseForm } from "@/components/admin/course-form";
import { CourseToggle } from "@/components/admin/course-toggle";
import { EmptyState } from "@/components/ui/empty-state";
import { DELIVERY_MODE_LABELS } from "@/lib/constants";
import type { Certification, ServiceCategory, Skill, TrainingCourse } from "@/types";

export const metadata: Metadata = { title: "Formations" };

export default async function AdminFormationsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: coursesData }, { data: categoriesData }, { data: skillsData }, { data: certificationsData }] =
    await Promise.all([
      supabase.from("training_courses").select("*").order("created_at", { ascending: false }),
      supabase.from("service_categories").select("*").eq("is_active", true).order("name"),
      supabase.from("skills").select("*").eq("is_active", true).order("name"),
      supabase.from("certifications").select("*").order("title"),
    ]);

  const courses = (coursesData ?? []) as TrainingCourse[];
  const categories = (categoriesData ?? []) as ServiceCategory[];
  const skills = (skillsData ?? []) as Skill[];
  const certifications = (certificationsData ?? []) as Certification[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Formations</h1>
        <p className="mt-1 text-sm text-slate-500">NEYAM Academy — gérez les formations, modules et examens.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {courses.length === 0 ? (
            <EmptyState title="Aucune formation créée pour le moment." />
          ) : (
            <Card>
              <div className="divide-y divide-slate-100">
                {courses.map((course) => (
                  <div key={course.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
                    <div className="min-w-0">
                      <Link href={`/admin/formations/${course.id}`} className="text-sm font-semibold text-slate-900 hover:underline">
                        {course.title}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <Badge tone={course.is_active ? "green" : "slate"}>
                          {course.is_active ? "Active" : "Inactive"}
                        </Badge>
                        <span className="text-xs text-slate-500">{DELIVERY_MODE_LABELS[course.delivery_mode]}</span>
                        {course.certification_enabled && <Badge tone="blue">Certifiante</Badge>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/formations/${course.id}/participants`}
                        className="text-sm font-medium text-brand-600 hover:underline"
                      >
                        Participants
                      </Link>
                      <CourseToggle courseId={course.id} isActive={course.is_active} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        <Card className="h-fit">
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Nouvelle formation</h2>
            <div className="mt-4">
              <CourseForm categories={categories} skills={skills} certifications={certifications} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
