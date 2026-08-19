"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createStaffingRequestSchema, mediaConsentSchema } from "@/lib/validations/staffing";
import type { ActionResult, StaffingRequestStatus } from "@/types";

export async function createStaffingRequestAction(
  _prev: ActionResult<string> | null,
  formData: FormData,
): Promise<ActionResult<string>> {
  const parsed = createStaffingRequestSchema.safeParse({
    companyId: formData.get("companyId"),
    title: formData.get("title"),
    numberOfWorkers: formData.get("numberOfWorkers"),
    categoryId: formData.get("categoryId"),
    description: formData.get("description"),
    city: formData.get("city"),
    district: formData.get("district"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    scheduleDescription: formData.get("scheduleDescription"),
    budgetPerWorker: formData.get("budgetPerWorker") || undefined,
    employmentMode: formData.get("employmentMode") || "temporary",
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
  const { data, error } = await supabase.rpc("create_staffing_request", {
    p_company_id: d.companyId,
    p_title: d.title,
    p_number_of_workers: d.numberOfWorkers,
    p_category_id: d.categoryId || null,
    p_description: d.description || null,
    p_city: d.city || null,
    p_district: d.district || null,
    p_start_date: d.startDate || null,
    p_end_date: d.endDate || null,
    p_schedule_description: d.scheduleDescription || null,
    p_budget_per_worker: d.budgetPerWorker ?? null,
    p_employment_mode: d.employmentMode,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible de créer cette demande de placement." };
  }

  revalidatePath("/entreprise/placements");

  return { success: true, data };
}

export async function updateStaffingRequestStatusAction(
  staffingRequestId: string,
  status: StaffingRequestStatus,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_staffing_request_status", {
    p_staffing_request_id: staffingRequestId,
    p_status: status,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de mettre à jour cette demande." };
  }

  revalidatePath("/entreprise/placements");
  revalidatePath("/admin/placements");

  return { success: true, data: undefined };
}

export async function proposeStaffingCandidatesAction(
  staffingRequestId: string,
  workerIds: string[],
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("propose_staffing_candidates", {
    p_staffing_request_id: staffingRequestId,
    p_worker_ids: workerIds,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de proposer ces candidats." };
  }

  revalidatePath("/admin/placements");
  revalidatePath("/entreprise/placements");

  return { success: true, data: undefined };
}

export async function respondToStaffingCandidacyAction(
  staffingCandidateId: string,
  accept: boolean,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("respond_to_staffing_candidacy", {
    p_staffing_candidate_id: staffingCandidateId,
    p_accept: accept,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de répondre à cette proposition." };
  }

  revalidatePath("/worker/invitations");

  return { success: true, data: undefined };
}

export async function recordMediaConsentAction(
  _prev: ActionResult<string> | null,
  formData: FormData,
): Promise<ActionResult<string>> {
  const platformsRaw = formData.get("platforms");
  const platforms =
    typeof platformsRaw === "string"
      ? platformsRaw
          .split(",")
          .map((p) => p.trim())
          .filter(Boolean)
      : [];

  const parsed = mediaConsentSchema.safeParse({
    usageScope: formData.get("usageScope"),
    platforms,
    relatedType: formData.get("relatedType") || undefined,
    relatedId: formData.get("relatedId") || undefined,
    validUntil: formData.get("validUntil"),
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
  const { data, error } = await supabase.rpc("record_media_consent", {
    p_usage_scope: d.usageScope,
    p_platforms: d.platforms,
    p_related_type: d.relatedType || null,
    p_related_id: d.relatedId || null,
    p_valid_until: d.validUntil || null,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible d'enregistrer ce consentement." };
  }

  revalidatePath("/worker/invitations");

  return { success: true, data };
}

export async function withdrawMediaConsentAction(consentId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("withdraw_media_consent", { p_consent_id: consentId });

  if (error) {
    return { success: false, error: error.message || "Impossible de retirer ce consentement." };
  }

  revalidatePath("/worker/invitations");

  return { success: true, data: undefined };
}
