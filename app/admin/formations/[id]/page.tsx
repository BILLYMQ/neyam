import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ModuleForm } from "@/components/admin/module-form";
import { AssessmentForm } from "@/components/admin/assessment-form";
import { QuestionForm } from "@/components/admin/question-form";
import { AssessorForm } from "@/components/admin/assessor-form";
import { QUESTION_TYPE_LABELS } from "@/lib/constants";
import type {
  TrainingAssessment,
  TrainingAssessor,
  TrainingCourse,
  TrainingModule,
  TrainingQuestion,
  TrainingQuestionOption,
} from "@/types";

export const metadata: Metadata = { title: "Détail de la formation" };

export default async function AdminCourseDetailPage({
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

  const [{ data: modulesData }, { data: assessmentsData }, { data: assessorsData }] = await Promise.all([
    supabase.from("training_modules").select("*").eq("course_id", id).order("position"),
    supabase.from("training_assessments").select("*").eq("course_id", id),
    supabase.from("training_assessors").select("*, profile:profiles(*)").eq("course_id", id),
  ]);

  const modules = (modulesData ?? []) as TrainingModule[];
  const assessments = (assessmentsData ?? []) as TrainingAssessment[];
  const assessors = (assessorsData ?? []) as unknown as (TrainingAssessor & {
    profile: { first_name: string; last_name: string; email: string };
  })[];

  const assessment = assessments[0];
  let questions: (TrainingQuestion & { options: TrainingQuestionOption[] })[] = [];
  if (assessment) {
    const [{ data: questionsData }, { data: optionsData }] = await Promise.all([
      supabase.from("training_questions").select("*").eq("assessment_id", assessment.id).order("position"),
      supabase
        .from("training_question_options")
        .select("*")
        .in(
          "question_id",
          (
            await supabase.from("training_questions").select("id").eq("assessment_id", assessment.id)
          ).data?.map((q) => q.id) ?? [],
        ),
    ]);
    const optionsByQuestion = new Map<string, TrainingQuestionOption[]>();
    for (const option of (optionsData ?? []) as TrainingQuestionOption[]) {
      const list = optionsByQuestion.get(option.question_id) ?? [];
      list.push(option);
      optionsByQuestion.set(option.question_id, list);
    }
    questions = ((questionsData ?? []) as TrainingQuestion[]).map((q) => ({
      ...q,
      options: optionsByQuestion.get(q.id) ?? [],
    }));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{course.title}</h1>
          <p className="mt-1 text-sm text-slate-500">/formations/{course.slug}</p>
        </div>
        <ButtonLink href={`/admin/formations/${id}/participants`} variant="outline" size="sm">
          Voir les participants
        </ButtonLink>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardContent>
              <h2 className="mb-3 text-sm font-semibold text-slate-900">
                Modules ({modules.length})
              </h2>
              <div className="space-y-2">
                {modules.map((module) => (
                  <div key={module.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2">
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {module.position}. {module.title}
                      </p>
                    </div>
                    {module.is_required && <Badge tone="blue">Obligatoire</Badge>}
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <ModuleForm courseId={id} nextPosition={modules.length + 1} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h2 className="mb-3 text-sm font-semibold text-slate-900">Examen</h2>
              {!assessment ? (
                <AssessmentForm courseId={id} />
              ) : (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{assessment.title}</p>
                    <p className="text-xs text-slate-500">
                      Score minimum {assessment.passing_score}% · {assessment.max_attempts} tentative(s)
                    </p>
                  </div>

                  <div className="space-y-3">
                    {questions.map((question, index) => (
                      <div key={question.id} className="rounded-lg border border-slate-200 p-3">
                        <p className="text-sm font-medium text-slate-900">
                          {index + 1}. {question.question}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {QUESTION_TYPE_LABELS[question.question_type]} · {question.points} point(s)
                        </p>
                        <ul className="mt-2 space-y-1">
                          {question.options.map((option) => (
                            <li
                              key={option.id}
                              className={
                                option.is_correct
                                  ? "text-xs font-medium text-emerald-700"
                                  : "text-xs text-slate-600"
                              }
                            >
                              {option.is_correct ? "✓" : "—"} {option.label}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  <QuestionForm assessmentId={assessment.id} nextPosition={questions.length + 1} />
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardContent>
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Évaluateurs désignés</h2>
            <div className="space-y-2">
              {assessors.length === 0 ? (
                <p className="text-sm text-slate-500">Aucun évaluateur désigné.</p>
              ) : (
                assessors.map((assessor) => (
                  <div key={assessor.id} className="flex items-center justify-between text-sm">
                    <span>
                      {assessor.profile.first_name} {assessor.profile.last_name}
                    </span>
                    <Badge tone={assessor.is_active ? "green" : "slate"}>
                      {assessor.is_active ? "Actif" : "Inactif"}
                    </Badge>
                  </div>
                ))
              )}
            </div>
            <div className="mt-4">
              <AssessorForm courseId={id} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
