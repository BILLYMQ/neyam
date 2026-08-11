"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  addDisputeEvidenceSchema,
  openDisputeSchema,
  resolveDisputeSchema,
} from "@/lib/validations/finance";
import type { ActionResult } from "@/types";

const EVIDENCE_BUCKET = "dispute-evidence";

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9.\-_]/g, "_").slice(-100);
}

export async function openDisputeAction(
  _prev: ActionResult<string> | null,
  formData: FormData,
): Promise<ActionResult<string>> {
  const parsed = openDisputeSchema.safeParse({
    missionId: formData.get("missionId"),
    againstProfileId: formData.get("againstProfileId"),
    category: formData.get("category"),
    description: formData.get("description"),
    priority: formData.get("priority") || "normal",
  });

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.flatten().fieldErrors.description?.[0] ??
        "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const { missionId, againstProfileId, category, description, priority } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("open_dispute", {
    p_mission_id: missionId,
    p_against_profile_id: againstProfileId,
    p_category: category,
    p_description: description,
    p_priority: priority,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible d'ouvrir ce litige." };
  }

  revalidatePath("/worker/litiges");
  revalidatePath("/client/litiges");
  revalidatePath("/admin/incidents");

  return { success: true, data };
}

export async function addDisputeEvidenceAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = addDisputeEvidenceSchema.safeParse({
    disputeId: formData.get("disputeId"),
    evidenceType: formData.get("evidenceType") || "other",
    file: formData.get("file"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.flatten().fieldErrors.file?.[0] ?? "Fichier invalide.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Vous devez être connecté." };
  }

  const { disputeId, evidenceType, file } = parsed.data;
  // Convention obligatoire pour les policies Storage : {uploader_id}/{dispute_id}/{fichier}
  const path = `${user.id}/${disputeId}/${Date.now()}-${sanitizeFileName(file.name)}`;

  const { error: uploadError } = await supabase.storage
    .from(EVIDENCE_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    return { success: false, error: "Échec de l'envoi du fichier. Réessayez." };
  }

  const { error } = await supabase.rpc("add_dispute_evidence", {
    p_dispute_id: disputeId,
    p_storage_path: path,
    p_evidence_type: evidenceType,
  });

  if (error) {
    await supabase.storage.from(EVIDENCE_BUCKET).remove([path]);
    return { success: false, error: error.message || "Impossible d'ajouter cette preuve." };
  }

  revalidatePath(`/worker/litiges/${disputeId}`);
  revalidatePath(`/client/litiges/${disputeId}`);
  revalidatePath(`/admin/incidents/${disputeId}`);

  return { success: true, data: undefined };
}

const SIGNED_URL_TTL_SECONDS = 120;

export async function getSignedEvidenceUrlAction(
  storagePath: string,
): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from(EVIDENCE_BUCKET)
    .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS);

  if (error || !data) {
    return { success: false, error: "Impossible de générer le lien de cette preuve." };
  }

  return { success: true, data: data.signedUrl };
}

export async function resolveDisputeAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = resolveDisputeSchema.safeParse({
    disputeId: formData.get("disputeId"),
    status: formData.get("status"),
    resolution: formData.get("resolution"),
    releaseEarning: formData.get("releaseEarning") || "unchanged",
  });

  if (!parsed.success) {
    return { success: false, error: "Veuillez corriger les erreurs du formulaire." };
  }

  const { disputeId, status, resolution, releaseEarning } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("resolve_dispute", {
    p_dispute_id: disputeId,
    p_status: status,
    p_resolution: resolution || null,
    p_release_earning:
      releaseEarning === "release" ? true : releaseEarning === "hold" ? false : null,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de résoudre ce litige." };
  }

  revalidatePath(`/admin/incidents/${disputeId}`);
  revalidatePath("/admin/incidents");
  revalidatePath("/admin/revenus");
  revalidatePath("/worker/litiges");
  revalidatePath("/client/litiges");

  return { success: true, data: undefined };
}
