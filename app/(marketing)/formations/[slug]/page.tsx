import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/session";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/marketing/page-hero";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EnrollButton } from "@/components/marketing/enroll-button";
import { DELIVERY_MODE_LABELS, SKILL_LEVEL_LABELS } from "@/lib/constants";
import type { ServiceCategory, TrainingCourse } from "@/types";

interface CourseWithCategory extends TrainingCourse {
  category: ServiceCategory | null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("training_courses")
    .select("title, description")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  return { title: data?.title ?? "Formation" };
}

export default async function FormationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("training_courses")
    .select("*, category:service_categories(*)")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!data) {
    notFound();
  }

  const course = data as unknown as CourseWithCategory;
  const profile = await getCurrentProfile();

  let alreadyEnrolled = false;
  if (profile?.role === "worker") {
    const { data: worker } = await supabase
      .from("workers")
      .select("id")
      .eq("profile_id", profile.id)
      .single();
    if (worker) {
      const { data: enrollment } = await supabase
        .from("training_enrollments")
        .select("id")
        .eq("course_id", course.id)
        .eq("worker_id", worker.id)
        .maybeSingle();
      alreadyEnrolled = Boolean(enrollment);
    }
  }

  return (
    <>
      <PageHero eyebrow="NEYAM Academy" title={course.title} description={course.description ?? undefined} />

      <section className="py-16">
        <Container className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardContent>
                <div className="flex flex-wrap items-center gap-2">
                  {course.category && <Badge tone="slate">{course.category.name}</Badge>}
                  <Badge tone="blue">{SKILL_LEVEL_LABELS[course.level]}</Badge>
                  {course.certification_enabled && <Badge tone="green">Formation certifiante</Badge>}
                </div>
                <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-slate-500">Mode</dt>
                    <dd className="mt-0.5 text-slate-900">{DELIVERY_MODE_LABELS[course.delivery_mode]}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Durée</dt>
                    <dd className="mt-0.5 text-slate-900">
                      {course.duration_hours !== null ? `${course.duration_hours} h` : "Non précisée"}
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          </div>

          <Card className="h-fit">
            <CardContent>
              <h2 className="mb-3 text-sm font-semibold text-slate-900">Inscription</h2>
              {!profile ? (
                <div className="space-y-3">
                  <p className="text-sm text-slate-600">
                    Connectez-vous en tant que professionnel pour vous inscrire à cette formation.
                  </p>
                  <ButtonLink href={`/connexion?next=/formations/${course.slug}`} size="sm">
                    Se connecter
                  </ButtonLink>
                </div>
              ) : profile.role !== "worker" ? (
                <p className="text-sm text-slate-500">
                  Seuls les professionnels peuvent s&apos;inscrire aux formations NEYAM.
                </p>
              ) : alreadyEnrolled ? (
                <div className="space-y-3">
                  <p className="text-sm text-slate-600">Vous êtes déjà inscrit à cette formation.</p>
                  <ButtonLink href="/worker/formations" size="sm" variant="outline">
                    Voir ma progression
                  </ButtonLink>
                </div>
              ) : (
                <EnrollButton courseId={course.id} />
              )}
            </CardContent>
          </Card>
        </Container>
      </section>
    </>
  );
}
