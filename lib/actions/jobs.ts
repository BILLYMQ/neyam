"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  createJobPostSchema,
  jobPreferencesSchema,
  reportJobPostSchema,
  scheduleInterviewSchema,
  sendJobOfferSchema,
  submitApplicationDraftSchema,
  workerEducationSchema,
  workerExperienceSchema,
} from "@/lib/validations/jobs";
import type { ActionResult, JobApplicationStatus, JobPostStatus, JobRejectionReason } from "@/types";

async function getOwnWorkerId(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<string | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: worker } = await supabase
    .from("workers")
    .select("id")
    .eq("profile_id", user.id)
    .single();

  return worker?.id ?? null;
}

// ---------------------------------------------------------------------------
// Offres d'emploi (entreprise)
// ---------------------------------------------------------------------------

export async function createJobPostAction(
  _prev: ActionResult<string> | null,
  formData: FormData,
): Promise<ActionResult<string>> {
  const parsed = createJobPostSchema.safeParse({
    companyId: formData.get("companyId"),
    title: formData.get("title"),
    description: formData.get("description"),
    responsibilities: formData.get("responsibilities"),
    employmentType: formData.get("employmentType"),
    workplaceType: formData.get("workplaceType") || "onsite",
    categoryId: formData.get("categoryId"),
    city: formData.get("city"),
    district: formData.get("district"),
    salaryMin: formData.get("salaryMin") || undefined,
    salaryMax: formData.get("salaryMax") || undefined,
    salaryPeriod: formData.get("salaryPeriod") || "monthly",
    positionsAvailable: formData.get("positionsAvailable") || 1,
    experienceYearsMin: formData.get("experienceYearsMin") || undefined,
    educationLevel: formData.get("educationLevel"),
    applicationDeadline: formData.get("applicationDeadline"),
    expectedStartDate: formData.get("expectedStartDate"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const d = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_job_post", {
    p_company_id: d.companyId,
    p_title: d.title,
    p_description: d.description,
    p_employment_type: d.employmentType,
    p_workplace_type: d.workplaceType,
    p_responsibilities: d.responsibilities || null,
    p_category_id: d.categoryId || null,
    p_city: d.city || null,
    p_district: d.district || null,
    p_latitude: null,
    p_longitude: null,
    p_salary_min: d.salaryMin ?? null,
    p_salary_max: d.salaryMax ?? null,
    p_salary_period: d.salaryPeriod,
    p_currency: "XAF",
    p_positions_available: d.positionsAvailable,
    p_experience_years_min: d.experienceYearsMin ?? null,
    p_education_level: d.educationLevel || null,
    p_application_deadline: d.applicationDeadline || null,
    p_expected_start_date: d.expectedStartDate || null,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible de créer cette offre." };
  }

  revalidatePath("/entreprise/offres");

  return { success: true, data };
}

export async function updateJobPostStatusAction(
  jobPostId: string,
  status: JobPostStatus,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_job_post_status", {
    p_job_post_id: jobPostId,
    p_status: status,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de mettre à jour cette offre." };
  }

  revalidatePath("/entreprise/offres");
  revalidatePath(`/entreprise/offres/${jobPostId}`);
  revalidatePath("/emplois");
  revalidatePath("/admin/offres-emploi");

  return { success: true, data: undefined };
}

export async function setJobPostSkillsAction(
  jobPostId: string,
  skills: { skillId: string; required: boolean; importance: number; minimumYears?: number }[],
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_job_post_skills", {
    p_job_post_id: jobPostId,
    p_skills: skills.map((s) => ({
      skill_id: s.skillId,
      required: s.required,
      importance: s.importance,
      minimum_years: s.minimumYears ?? null,
    })),
  });

  if (error) {
    return { success: false, error: error.message || "Impossible d'enregistrer les compétences." };
  }

  revalidatePath(`/entreprise/offres/${jobPostId}`);

  return { success: true, data: undefined };
}

export async function setJobApplicationQuestionsAction(
  jobPostId: string,
  questions: { question: string; questionType: string; options?: string[]; required: boolean }[],
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_job_application_questions", {
    p_job_post_id: jobPostId,
    p_questions: questions.map((q) => ({
      question: q.question,
      question_type: q.questionType,
      options: q.options ?? null,
      required: q.required,
    })),
  });

  if (error) {
    return { success: false, error: error.message || "Impossible d'enregistrer les questions." };
  }

  revalidatePath(`/entreprise/offres/${jobPostId}`);

  return { success: true, data: undefined };
}

export async function reportJobPostAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = reportJobPostSchema.safeParse({
    jobPostId: formData.get("jobPostId"),
    reason: formData.get("reason"),
    details: formData.get("details"),
  });

  if (!parsed.success) {
    return { success: false, error: "Veuillez sélectionner un motif valide." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("report_job_post", {
    p_job_post_id: parsed.data.jobPostId,
    p_reason: parsed.data.reason,
    p_details: parsed.data.details || null,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible d'envoyer ce signalement." };
  }

  return { success: true, data: undefined };
}

export async function resolveJobReportAction(
  reportId: string,
  status: "resolved" | "dismissed",
  resolutionNotes?: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("resolve_job_report", {
    p_report_id: reportId,
    p_status: status,
    p_resolution_notes: resolutionNotes || null,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de traiter ce signalement." };
  }

  revalidatePath("/admin/signalements-emploi");

  return { success: true, data: undefined };
}

// ---------------------------------------------------------------------------
// Candidatures (candidat)
// ---------------------------------------------------------------------------

export async function startJobApplicationAction(jobPostId: string): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("start_job_application", { p_job_post_id: jobPostId });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible de démarrer cette candidature." };
  }

  revalidatePath("/worker/candidatures");

  return { success: true, data };
}

export async function saveApplicationDraftAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = submitApplicationDraftSchema.safeParse({
    applicationId: formData.get("applicationId"),
    coverMessage: formData.get("coverMessage"),
    salaryExpectation: formData.get("salaryExpectation") || undefined,
    availableFrom: formData.get("availableFrom"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("save_application_draft", {
    p_application_id: d.applicationId,
    p_cover_message: d.coverMessage || null,
    p_salary_expectation: d.salaryExpectation ?? null,
    p_available_from: d.availableFrom || null,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible d'enregistrer le brouillon." };
  }

  revalidatePath(`/worker/candidatures/${d.applicationId}`);

  return { success: true, data: undefined };
}

export async function submitApplicationAnswersAction(
  applicationId: string,
  answers: { questionId: string; answerText?: string; answerNumber?: number; answerOptions?: string[] }[],
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_application_answers", {
    p_application_id: applicationId,
    p_answers: answers.map((a) => ({
      question_id: a.questionId,
      answer_text: a.answerText ?? null,
      answer_number: a.answerNumber ?? null,
      answer_options: a.answerOptions ?? null,
    })),
  });

  if (error) {
    return { success: false, error: error.message || "Impossible d'enregistrer vos réponses." };
  }

  revalidatePath(`/worker/candidatures/${applicationId}`);

  return { success: true, data: undefined };
}

export async function submitJobApplicationAction(applicationId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_job_application", { p_application_id: applicationId });

  if (error) {
    return { success: false, error: error.message || "Impossible d'envoyer cette candidature." };
  }

  revalidatePath("/worker/candidatures");
  revalidatePath(`/worker/candidatures/${applicationId}`);

  return { success: true, data: undefined };
}

export async function withdrawJobApplicationAction(applicationId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("withdraw_job_application", { p_application_id: applicationId });

  if (error) {
    return { success: false, error: error.message || "Impossible de retirer cette candidature." };
  }

  revalidatePath("/worker/candidatures");
  revalidatePath(`/worker/candidatures/${applicationId}`);

  return { success: true, data: undefined };
}

export async function markApplicationViewedAction(applicationId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_application_viewed", { p_application_id: applicationId });

  if (error) {
    return { success: false, error: error.message || "Action impossible." };
  }

  revalidatePath(`/entreprise/candidatures/${applicationId}`);

  return { success: true, data: undefined };
}

export async function updateApplicationStatusAction(
  applicationId: string,
  status: JobApplicationStatus,
  note?: string,
  reasonInternal?: JobRejectionReason,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_application_status", {
    p_application_id: applicationId,
    p_status: status,
    p_note: note || null,
    p_reason_internal: reasonInternal || null,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de mettre à jour cette candidature." };
  }

  revalidatePath("/entreprise/candidatures");
  revalidatePath(`/entreprise/candidatures/${applicationId}`);

  return { success: true, data: undefined };
}

// ---------------------------------------------------------------------------
// Invitations, entretiens, offres
// ---------------------------------------------------------------------------

export async function sendJobInvitationAction(
  jobPostId: string,
  workerId: string,
  message?: string,
): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("send_job_invitation", {
    p_job_post_id: jobPostId,
    p_worker_id: workerId,
    p_message: message || null,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible d'envoyer cette invitation." };
  }

  revalidatePath("/entreprise/candidats");

  return { success: true, data };
}

export async function respondToJobInvitationAction(
  invitationId: string,
  accept: boolean,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("respond_to_job_invitation", {
    p_invitation_id: invitationId,
    p_accept: accept,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de répondre à cette invitation." };
  }

  revalidatePath("/worker/invitations");
  revalidatePath("/worker/candidatures");

  return { success: true, data: undefined };
}

export async function scheduleInterviewAction(
  _prev: ActionResult<string> | null,
  formData: FormData,
): Promise<ActionResult<string>> {
  const parsed = scheduleInterviewSchema.safeParse({
    applicationId: formData.get("applicationId"),
    interviewType: formData.get("interviewType"),
    scheduledAt: formData.get("scheduledAt"),
    durationMinutes: formData.get("durationMinutes") || 30,
    location: formData.get("location"),
    meetingUrl: formData.get("meetingUrl"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const d = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("schedule_interview", {
    p_application_id: d.applicationId,
    p_interview_type: d.interviewType,
    p_scheduled_at: new Date(d.scheduledAt).toISOString(),
    p_duration_minutes: d.durationMinutes,
    p_location: d.location || null,
    p_meeting_url: d.meetingUrl || null,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible de planifier cet entretien." };
  }

  revalidatePath("/entreprise/entretiens");
  revalidatePath(`/entreprise/candidatures/${d.applicationId}`);

  return { success: true, data };
}

export async function respondToInterviewAction(
  interviewId: string,
  response: "confirm" | "decline" | "reschedule_request",
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("respond_to_interview", {
    p_interview_id: interviewId,
    p_response: response,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de répondre à cet entretien." };
  }

  revalidatePath("/worker/entretiens");

  return { success: true, data: undefined };
}

export async function completeInterviewAction(
  interviewId: string,
  notesPrivate?: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("complete_interview", {
    p_interview_id: interviewId,
    p_notes_private: notesPrivate || null,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de clôturer cet entretien." };
  }

  revalidatePath("/entreprise/entretiens");

  return { success: true, data: undefined };
}

export async function addInterviewNoteAction(interviewId: string, notes: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("add_interview_note", {
    p_interview_id: interviewId,
    p_notes: notes,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible d'enregistrer cette note." };
  }

  revalidatePath("/entreprise/entretiens");

  return { success: true, data: undefined };
}

export async function sendJobOfferAction(
  _prev: ActionResult<string> | null,
  formData: FormData,
): Promise<ActionResult<string>> {
  const parsed = sendJobOfferSchema.safeParse({
    applicationId: formData.get("applicationId"),
    salary: formData.get("salary"),
    employmentType: formData.get("employmentType"),
    currency: formData.get("currency") || "XAF",
    startDate: formData.get("startDate"),
    message: formData.get("message"),
    expiresAt: formData.get("expiresAt"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const d = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("send_job_offer", {
    p_application_id: d.applicationId,
    p_salary: d.salary,
    p_employment_type: d.employmentType,
    p_currency: d.currency,
    p_start_date: d.startDate || null,
    p_message: d.message || null,
    p_expires_at: d.expiresAt ? new Date(d.expiresAt).toISOString() : null,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible d'envoyer cette offre." };
  }

  revalidatePath(`/entreprise/candidatures/${d.applicationId}`);

  return { success: true, data };
}

export async function respondToJobOfferAction(offerId: string, accept: boolean): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("respond_to_job_offer", {
    p_offer_id: offerId,
    p_accept: accept,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de répondre à cette offre." };
  }

  revalidatePath("/worker/candidatures");

  return { success: true, data: undefined };
}

// ---------------------------------------------------------------------------
// CV NEYAM et préférences d'emploi (candidat)
// ---------------------------------------------------------------------------

export async function saveJobPreferencesAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = jobPreferencesSchema.safeParse({
    employmentStatus: formData.get("employmentStatus"),
    activelyLooking: formData.get("activelyLooking") === "on",
    availableFrom: formData.get("availableFrom"),
    preferredCities: formData.getAll("preferredCities"),
    preferredEmploymentTypes: formData.getAll("preferredEmploymentTypes"),
    minimumSalary: formData.get("minimumSalary") || undefined,
    willingToRelocate: formData.get("willingToRelocate") === "on",
    remoteAllowed: formData.get("remoteAllowed") === "on",
    profileVisibleToRecruiters: formData.get("profileVisibleToRecruiters") === "on",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const supabase = await createClient();
  const workerId = await getOwnWorkerId(supabase);
  if (!workerId) {
    return { success: false, error: "Profil travailleur introuvable." };
  }

  const d = parsed.data;
  const { error } = await supabase.from("job_preferences").upsert(
    {
      worker_id: workerId,
      employment_status: d.employmentStatus || null,
      actively_looking: d.activelyLooking,
      available_from: d.availableFrom || null,
      preferred_cities: d.preferredCities,
      preferred_employment_types: d.preferredEmploymentTypes,
      minimum_salary: d.minimumSalary ?? null,
      willing_to_relocate: d.willingToRelocate,
      remote_allowed: d.remoteAllowed,
      profile_visible_to_recruiters: d.profileVisibleToRecruiters,
    },
    { onConflict: "worker_id" },
  );

  if (error) {
    return { success: false, error: "Impossible d'enregistrer vos préférences." };
  }

  revalidatePath("/worker/preferences-emploi");

  return { success: true, data: undefined };
}

export async function addWorkerExperienceAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = workerExperienceSchema.safeParse({
    jobTitle: formData.get("jobTitle"),
    companyName: formData.get("companyName"),
    city: formData.get("city"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    currentlyWorking: formData.get("currentlyWorking") === "on",
    description: formData.get("description"),
    referenceAvailable: formData.get("referenceAvailable") === "on",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const supabase = await createClient();
  const workerId = await getOwnWorkerId(supabase);
  if (!workerId) {
    return { success: false, error: "Profil travailleur introuvable." };
  }

  const d = parsed.data;
  const { error } = await supabase.from("worker_experiences").insert({
    worker_id: workerId,
    job_title: d.jobTitle,
    company_name: d.companyName,
    city: d.city || null,
    start_date: d.startDate,
    end_date: d.currentlyWorking ? null : d.endDate || null,
    currently_working: d.currentlyWorking,
    description: d.description || null,
    reference_available: d.referenceAvailable,
  });

  if (error) {
    return { success: false, error: "Impossible d'ajouter cette expérience." };
  }

  revalidatePath("/worker/cv");

  return { success: true, data: undefined };
}

export async function removeWorkerExperienceAction(experienceId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const workerId = await getOwnWorkerId(supabase);
  if (!workerId) {
    return { success: false, error: "Profil travailleur introuvable." };
  }

  const { error } = await supabase
    .from("worker_experiences")
    .delete()
    .eq("id", experienceId)
    .eq("worker_id", workerId);

  if (error) {
    return { success: false, error: "Impossible de supprimer cette expérience." };
  }

  revalidatePath("/worker/cv");

  return { success: true, data: undefined };
}

export async function addWorkerEducationAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = workerEducationSchema.safeParse({
    institution: formData.get("institution"),
    qualification: formData.get("qualification"),
    fieldOfStudy: formData.get("fieldOfStudy"),
    city: formData.get("city"),
    startYear: formData.get("startYear") || undefined,
    endYear: formData.get("endYear") || undefined,
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const supabase = await createClient();
  const workerId = await getOwnWorkerId(supabase);
  if (!workerId) {
    return { success: false, error: "Profil travailleur introuvable." };
  }

  const d = parsed.data;
  const { error } = await supabase.from("worker_education").insert({
    worker_id: workerId,
    institution: d.institution,
    qualification: d.qualification,
    field_of_study: d.fieldOfStudy || null,
    city: d.city || null,
    start_year: d.startYear ?? null,
    end_year: d.endYear ?? null,
    description: d.description || null,
  });

  if (error) {
    return { success: false, error: "Impossible d'ajouter ce diplôme." };
  }

  revalidatePath("/worker/cv");

  return { success: true, data: undefined };
}

export async function removeWorkerEducationAction(educationId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const workerId = await getOwnWorkerId(supabase);
  if (!workerId) {
    return { success: false, error: "Profil travailleur introuvable." };
  }

  const { error } = await supabase
    .from("worker_education")
    .delete()
    .eq("id", educationId)
    .eq("worker_id", workerId);

  if (error) {
    return { success: false, error: "Impossible de supprimer ce diplôme." };
  }

  revalidatePath("/worker/cv");

  return { success: true, data: undefined };
}

// ---------------------------------------------------------------------------
// Favoris (offres et candidats)
// ---------------------------------------------------------------------------

export async function toggleFavoriteJobPostAction(
  jobPostId: string,
  favorite: boolean,
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: "Connexion requise." };
  }

  if (favorite) {
    const { error } = await supabase
      .from("job_post_favorites")
      .insert({ profile_id: user.id, job_post_id: jobPostId });
    if (error && error.code !== "23505") {
      return { success: false, error: "Impossible d'ajouter cette offre aux favoris." };
    }
  } else {
    const { error } = await supabase
      .from("job_post_favorites")
      .delete()
      .eq("profile_id", user.id)
      .eq("job_post_id", jobPostId);
    if (error) {
      return { success: false, error: "Impossible de retirer cette offre des favoris." };
    }
  }

  revalidatePath("/emplois");
  revalidatePath("/worker/emplois");

  return { success: true, data: undefined };
}

export async function toggleFavoriteCandidateAction(
  companyId: string,
  workerId: string,
  favorite: boolean,
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: "Connexion requise." };
  }

  if (favorite) {
    const { error } = await supabase
      .from("company_favorite_candidates")
      .insert({ company_id: companyId, worker_id: workerId, saved_by: user.id });
    if (error && error.code !== "23505") {
      return { success: false, error: "Impossible d'ajouter ce candidat aux favoris." };
    }
  } else {
    const { error } = await supabase
      .from("company_favorite_candidates")
      .delete()
      .eq("company_id", companyId)
      .eq("worker_id", workerId);
    if (error) {
      return { success: false, error: "Impossible de retirer ce candidat des favoris." };
    }
  }

  revalidatePath("/entreprise/candidats");

  return { success: true, data: undefined };
}
