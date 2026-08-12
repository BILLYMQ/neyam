"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  createCertificationSchema,
  issueCertificationSchema,
  setCertificationStatusSchema,
} from "@/lib/validations/certifications";
import type { ActionResult } from "@/types";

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

export async function createCertificationAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = createCertificationSchema.safeParse({
    title: formData.get("title"),
    code: formData.get("code"),
    description: formData.get("description"),
    skillId: formData.get("skillId"),
    validityMonths: formData.get("validityMonths") || undefined,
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
  const { error } = await supabase.from("certifications").insert({
    title: data.title,
    code: data.code,
    description: data.description || null,
    skill_id: data.skillId || null,
    validity_months: data.validityMonths ?? null,
    is_active: data.isActive,
  });

  if (error) {
    const message = error.code === "23505" ? "Ce code existe déjà." : "Impossible de créer la certification.";
    return { success: false, error: message };
  }

  revalidatePath("/admin/certifications");
  return { success: true, data: undefined };
}

export async function issueCertificationAction(
  workerId: string,
  certificationId: string,
): Promise<ActionResult<string>> {
  const parsed = issueCertificationSchema.safeParse({ workerId, certificationId });
  if (!parsed.success) return { success: false, error: "Requête invalide." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("issue_certification", {
    p_worker_id: parsed.data.workerId,
    p_certification_id: parsed.data.certificationId,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible de délivrer cette certification." };
  }

  revalidatePath("/admin/certifications");
  revalidatePath("/worker/certifications");
  return { success: true, data };
}

export async function setCertificationStatusAction(
  workerCertificationId: string,
  status: "active" | "expired" | "revoked",
  reason?: string,
): Promise<ActionResult> {
  const parsed = setCertificationStatusSchema.safeParse({ workerCertificationId, status, reason });
  if (!parsed.success) return { success: false, error: "Requête invalide." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_certification_status", {
    p_worker_certification_id: parsed.data.workerCertificationId,
    p_status: parsed.data.status,
    p_reason: parsed.data.reason || null,
  });

  if (error) return { success: false, error: error.message || "Impossible de mettre à jour cette certification." };

  revalidatePath("/admin/certifications");
  revalidatePath("/worker/certifications");
  return { success: true, data: undefined };
}
