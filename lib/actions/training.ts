"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  createAssessmentSchema,
  createCourseSchema,
  createModuleSchema,
  createQuestionSchema,
  recordPracticalSchema,
  setAssessorSchema,
  submitAttemptSchema,
} from "@/lib/validations/training";
import type { ActionResult, AssessmentQuestionPublic } from "@/types";

async function requireAdminProfile(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<Extract<ActionResult, { success: false }> | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Vous devez être connecté." };

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile || profile.role !== "admin") {
    return { success: false, error: "Action réservée aux administrateurs." };
  }
  return null;
}

export async function createCourseAction(
  _prev: ActionResult<string> | null,
  formData: FormData,
): Promise<ActionResult<string>> {
  const parsed = createCourseSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    categoryId: formData.get("categoryId"),
    skillId: formData.get("skillId"),
    level: formData.get("level"),
    durationHours: formData.get("durationHours") || undefined,
    deliveryMode: formData.get("deliveryMode"),
    certificationEnabled: formData.get("certificationEnabled") === "on",
    certificationId: formData.get("certificationId"),
    passingScore: formData.get("passingScore") || undefined,
    isActive: formData.get("isActive") !== "off",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const supabase = await createClient();
  const guardError = await requireAdminProfile(supabase);
  if (guardError) return guardError;

  const data = parsed.data;
  const { data: course, error } = await supabase
    .from("training_courses")
    .insert({
      title: data.title,
      slug: data.slug,
      description: data.description || null,
      category_id: data.categoryId || null,
      skill_id: data.skillId || null,
      level: data.level,
      duration_hours: data.durationHours ?? null,
      delivery_mode: data.deliveryMode,
      certification_enabled: data.certificationEnabled,
      certification_id: data.certificationEnabled ? data.certificationId || null : null,
      passing_score: data.passingScore ?? null,
      is_active: data.isActive,
    })
    .select("id")
    .single();

  if (error || !course) {
    const message = error?.code === "23505" ? "Ce slug existe déjà." : "Impossible de créer la formation.";
    return { success: false, error: message };
  }

  revalidatePath("/admin/formations");
  revalidatePath("/formations");

  return { success: true, data: course.id };
}

export async function toggleCourseActiveAction(courseId: string, isActive: boolean): Promise<ActionResult> {
  const supabase = await createClient();
  const guardError = await requireAdminProfile(supabase);
  if (guardError) return guardError;

  const { error } = await supabase.from("training_courses").update({ is_active: isActive }).eq("id", courseId);
  if (error) return { success: false, error: "Impossible de mettre à jour la formation." };

  revalidatePath("/admin/formations");
  revalidatePath("/formations");
  return { success: true, data: undefined };
}

export async function createModuleAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = createModuleSchema.safeParse({
    courseId: formData.get("courseId"),
    title: formData.get("title"),
    description: formData.get("description"),
    position: formData.get("position") || 0,
    estimatedMinutes: formData.get("estimatedMinutes") || undefined,
    content: formData.get("content"),
    isRequired: formData.get("isRequired") !== "off",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const supabase = await createClient();
  const guardError = await requireAdminProfile(supabase);
  if (guardError) return guardError;

  const data = parsed.data;
  const { error } = await supabase.from("training_modules").insert({
    course_id: data.courseId,
    title: data.title,
    description: data.description || null,
    position: data.position,
    estimated_minutes: data.estimatedMinutes ?? null,
    content: data.content || null,
    is_required: data.isRequired,
  });

  if (error) return { success: false, error: "Impossible de créer le module." };

  revalidatePath(`/admin/formations/${data.courseId}`);
  return { success: true, data: undefined };
}

export async function createAssessmentAction(
  _prev: ActionResult<string> | null,
  formData: FormData,
): Promise<ActionResult<string>> {
  const parsed = createAssessmentSchema.safeParse({
    courseId: formData.get("courseId"),
    title: formData.get("title"),
    description: formData.get("description"),
    passingScore: formData.get("passingScore"),
    maxAttempts: formData.get("maxAttempts") || 3,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const supabase = await createClient();
  const guardError = await requireAdminProfile(supabase);
  if (guardError) return guardError;

  const data = parsed.data;
  const { data: assessment, error } = await supabase
    .from("training_assessments")
    .insert({
      course_id: data.courseId,
      title: data.title,
      description: data.description || null,
      passing_score: data.passingScore,
      max_attempts: data.maxAttempts,
    })
    .select("id")
    .single();

  if (error || !assessment) return { success: false, error: "Impossible de créer l'examen." };

  revalidatePath(`/admin/formations/${data.courseId}`);
  return { success: true, data: assessment.id };
}

export async function createQuestionAction(input: {
  assessmentId: string;
  question: string;
  questionType: string;
  position: number;
  points: number;
  options: { label: string; isCorrect: boolean }[];
}): Promise<ActionResult> {
  const parsed = createQuestionSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Question invalide." };
  }

  const supabase = await createClient();
  const guardError = await requireAdminProfile(supabase);
  if (guardError) return guardError;

  const data = parsed.data;
  const { data: question, error } = await supabase
    .from("training_questions")
    .insert({
      assessment_id: data.assessmentId,
      question: data.question,
      question_type: data.questionType,
      position: data.position,
      points: data.points,
    })
    .select("id")
    .single();

  if (error || !question) return { success: false, error: "Impossible de créer la question." };

  const { error: optionsError } = await supabase.from("training_question_options").insert(
    data.options.map((option, index) => ({
      question_id: question.id,
      label: option.label,
      is_correct: option.isCorrect,
      position: index,
    })),
  );

  if (optionsError) {
    await supabase.from("training_questions").delete().eq("id", question.id);
    return { success: false, error: "Impossible d'enregistrer les options de réponse." };
  }

  return { success: true, data: undefined };
}

export async function enrollInCourseAction(courseId: string): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("enroll_in_course", { p_course_id: courseId });
  if (error || !data) {
    return { success: false, error: error?.message || "Impossible de vous inscrire à cette formation." };
  }

  revalidatePath("/worker/formations");
  revalidatePath(`/formations`);
  return { success: true, data };
}

export async function updateProgressAction(
  enrollmentId: string,
  moduleId: string,
  status: "not_started" | "in_progress" | "completed",
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_training_progress", {
    p_enrollment_id: enrollmentId,
    p_module_id: moduleId,
    p_status: status,
  });
  if (error) return { success: false, error: error.message || "Impossible de mettre à jour la progression." };

  revalidatePath(`/worker/formations/${enrollmentId}`);
  return { success: true, data: undefined };
}

export async function getAssessmentQuestionsAction(
  assessmentId: string,
): Promise<ActionResult<AssessmentQuestionPublic[]>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_assessment_questions", {
    p_assessment_id: assessmentId,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de charger l'examen." };
  }

  return { success: true, data: data ?? [] };
}

export async function startAssessmentAttemptAction(assessmentId: string): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("start_assessment_attempt", { p_assessment_id: assessmentId });
  if (error || !data) {
    return { success: false, error: error?.message || "Impossible de démarrer cet examen." };
  }
  return { success: true, data };
}

export async function submitAssessmentAttemptAction(
  attemptId: string,
  answers: { question_id: string; option_ids?: string[]; text?: string }[],
): Promise<ActionResult<{ score: number; passed: boolean }>> {
  const parsed = submitAttemptSchema.safeParse({ attemptId, answers });
  if (!parsed.success) {
    return { success: false, error: "Réponses invalides." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("submit_assessment_attempt", {
    p_attempt_id: attemptId,
    p_answers: answers,
  });

  if (error || !data || data.length === 0) {
    return { success: false, error: error?.message || "Impossible de soumettre cet examen." };
  }

  revalidatePath("/worker/formations");
  return { success: true, data: data[0] };
}

export async function recordPracticalAssessmentAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = recordPracticalSchema.safeParse({
    enrollmentId: formData.get("enrollmentId"),
    status: formData.get("status"),
    score: formData.get("score") || undefined,
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return { success: false, error: "Veuillez corriger les erreurs du formulaire." };
  }

  const supabase = await createClient();
  const { enrollmentId, status, score, notes } = parsed.data;
  const { error } = await supabase.rpc("record_practical_assessment", {
    p_enrollment_id: enrollmentId,
    p_status: status,
    p_score: score ?? null,
    p_notes: notes || null,
  });

  if (error) return { success: false, error: error.message || "Impossible d'enregistrer l'évaluation pratique." };

  revalidatePath("/admin/formations");
  return { success: true, data: undefined };
}

export async function setAssessorAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = setAssessorSchema.safeParse({
    email: formData.get("email"),
    courseId: formData.get("courseId"),
    isActive: formData.get("isActive") !== "off",
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Formulaire invalide." };
  }

  const supabase = await createClient();
  const guardError = await requireAdminProfile(supabase);
  if (guardError) return guardError;

  const { email, courseId, isActive } = parsed.data;

  const { data: targetProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (!targetProfile) {
    return { success: false, error: "Aucun profil NEYAM ne correspond à cet e-mail." };
  }

  const { error } = await supabase
    .from("training_assessors")
    .upsert(
      { profile_id: targetProfile.id, course_id: courseId, is_active: isActive },
      { onConflict: "profile_id,course_id" },
    );

  if (error) return { success: false, error: "Impossible d'enregistrer cet évaluateur." };

  revalidatePath(`/admin/formations/${courseId}`);
  return { success: true, data: undefined };
}
