"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { uploadCandidateDocumentSchema } from "@/lib/validations/candidate-documents";
import type { ActionResult } from "@/types";

const BUCKET = "job-application-documents";
const SIGNED_URL_TTL_SECONDS = 120;

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9.\-_]/g, "_").slice(-100);
}

export async function uploadCandidateDocumentAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = uploadCandidateDocumentSchema.safeParse({
    documentType: formData.get("documentType"),
    label: formData.get("label"),
    file: formData.get("file"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.flatten().fieldErrors.file?.[0] ??
        "Veuillez sélectionner un document valide.",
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

  const { documentType, label, file } = parsed.data;
  // Convention obligatoire pour les policies Storage : {applicant_id}/...
  // "library" (pas d'application_id) : le document appartient au candidat,
  // pas à une candidature précise — le rattachement se fait séparément.
  const path = `${user.id}/library/${documentType}-${Date.now()}-${sanitizeFileName(file.name)}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    return { success: false, error: "Échec de l'envoi du fichier. Réessayez." };
  }

  const { error: insertError } = await supabase.from("candidate_documents").insert({
    applicant_id: user.id,
    document_type: documentType,
    storage_path: path,
    file_name: file.name,
    label: label || null,
    file_size_bytes: file.size,
  });

  if (insertError) {
    await supabase.storage.from(BUCKET).remove([path]);
    return { success: false, error: "Impossible d'enregistrer ce document." };
  }

  revalidatePath("/worker/documents-emploi");
  revalidatePath("/worker/cv");

  return { success: true, data: undefined };
}

export async function setPrimaryCvAction(documentId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_primary_cv", { p_document_id: documentId });

  if (error) {
    return { success: false, error: error.message || "Impossible de définir ce CV comme principal." };
  }

  revalidatePath("/worker/documents-emploi");

  return { success: true, data: undefined };
}

export async function renameCandidateDocumentAction(documentId: string, label: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("rename_candidate_document", {
    p_document_id: documentId,
    p_label: label,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de renommer ce document." };
  }

  revalidatePath("/worker/documents-emploi");

  return { success: true, data: undefined };
}

export async function deleteCandidateDocumentAction(documentId: string): Promise<ActionResult> {
  const supabase = await createClient();

  const { data: document } = await supabase
    .from("candidate_documents")
    .select("storage_path")
    .eq("id", documentId)
    .maybeSingle();

  const { error } = await supabase.rpc("delete_candidate_document", { p_document_id: documentId });

  if (error) {
    return { success: false, error: error.message || "Impossible de supprimer ce document." };
  }

  if (document?.storage_path) {
    await supabase.storage.from(BUCKET).remove([document.storage_path]);
  }

  revalidatePath("/worker/documents-emploi");
  revalidatePath("/worker/cv");

  return { success: true, data: undefined };
}

export async function attachDocumentToApplicationAction(
  applicationId: string,
  documentId: string,
  role: "cv" | "cover_letter" | "other" = "cv",
): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("attach_document_to_application", {
    p_application_id: applicationId,
    p_document_id: documentId,
    p_role: role,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible de rattacher ce document." };
  }

  revalidatePath(`/worker/candidatures/${applicationId}`);

  return { success: true, data };
}

export async function detachDocumentFromApplicationAction(
  applicationId: string,
  documentId: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("detach_document_from_application", {
    p_application_id: applicationId,
    p_document_id: documentId,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de retirer ce document." };
  }

  revalidatePath(`/worker/candidatures/${applicationId}`);

  return { success: true, data: undefined };
}

export async function reportCandidateDocumentAction(
  documentId: string,
  reason: string,
  details?: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("report_candidate_document", {
    p_document_id: documentId,
    p_reason: reason,
    p_details: details || null,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible d'envoyer ce signalement." };
  }

  return { success: true, data: undefined };
}

export async function resolveCandidateDocumentReportAction(
  reportId: string,
  status: "resolved" | "dismissed",
  resolutionNotes?: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("resolve_candidate_document_report", {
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

export async function getSignedCandidateDocumentUrlAction(storagePath: string): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS);

  if (error || !data) {
    return { success: false, error: "Impossible de générer le lien de ce document." };
  }

  return { success: true, data: data.signedUrl };
}
