import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/marketing/page-hero";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { DELIVERY_MODE_LABELS, SKILL_LEVEL_LABELS } from "@/lib/constants";
import type { ServiceCategory, TrainingCourse } from "@/types";

export const metadata: Metadata = {
  title: "Formations",
  description: "Les formations NEYAM Academy pour développer vos compétences et vous faire certifier.",
};

interface CourseWithCategory extends TrainingCourse {
  category: ServiceCategory | null;
}

export default async function FormationsPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from("training_courses")
    .select("*, category:service_categories(*)")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  const courses = (data ?? []) as unknown as CourseWithCategory[];

  return (
    <>
      <PageHero
        eyebrow="NEYAM Academy"
        title="Développez vos compétences avec NEYAM"
        description="Suivez des formations, passez des examens et obtenez une certification NEYAM reconnue sur votre profil professionnel. Seuls les professionnels connectés peuvent s'inscrire."
      />

      <section className="py-16">
        <Container>
          {courses.length === 0 ? (
            <EmptyState
              title="Aucune formation disponible pour le moment."
              description="Le programme de formations NEYAM sera annoncé prochainement."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <Link key={course.id} href={`/formations/${course.slug}`}>
                  <Card className="h-full transition-shadow hover:shadow-md">
                    <CardContent>
                      <div className="flex flex-wrap items-center gap-2">
                        {course.category && <Badge tone="slate">{course.category.name}</Badge>}
                        <Badge tone="blue">{SKILL_LEVEL_LABELS[course.level]}</Badge>
                        {course.certification_enabled && <Badge tone="green">Certifiante</Badge>}
                      </div>
                      <h2 className="mt-3 text-base font-semibold text-slate-900">{course.title}</h2>
                      {course.description && (
                        <p className="mt-2 line-clamp-3 text-sm text-slate-600">{course.description}</p>
                      )}
                      <div className="mt-4 flex items-center gap-3 text-xs text-slate-500">
                        <span>{DELIVERY_MODE_LABELS[course.delivery_mode]}</span>
                        {course.duration_hours !== null && <span>{course.duration_hours} h</span>}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
