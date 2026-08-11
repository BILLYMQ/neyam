"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { uploadDocumentSchema } from "@/lib/validations/documents";
import type { ActionResult } from "@/types";

const BUCKET = "worker-documents";
const SIGNED_URL_TTL_SECONDS = 120;

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9.\-_]/g, "_").slice(-100);
}

export async function uploadDocumentAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = uploadDocumentSchema.safeParse({
    documentType: formData.get("documentType"),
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

  const { data: worker } = await supabase
    .from("workers")
    .select("id")
    .eq("profile_id", user.id)
    .single();

  if (!worker) {
    return { success: false, error: "Profil travailleur introuvable." };
  }

  const { documentType, file } = parsed.data;
  // Convention obligatoire pour les policies Storage : {auth.uid()}/...
  const path = `${user.id}/${documentType}-${Date.now()}-${sanitizeFileName(file.name)}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    return { success: false, error: "Échec de l'envoi du fichier. Réessayez." };
  }

  const { error: insertError } = await supabase.from("worker_documents").insert({
    worker_id: worker.id,
    document_type: documentType,
    storage_path: path,
    status: "pending",
  });

  if (insertError) {
    await supabase.storage.from(BUCKET).remove([path]);
    return { success: false, error: "Impossible d'enregistrer le document." };
  }

  revalidatePath("/worker/documents");
  revalidatePath("/worker");

  return { success: true, data: undefined };
}

export async function deleteDocumentAction(
  documentId: string,
): Promise<ActionResult> {
  const supabase = await createClient();

  const { data: document } = await supabase
    .from("worker_documents")
    .select("id, storage_path, status")
    .eq("id", documentId)
    .single();

  if (!document) {
    return { success: false, error: "Document introuvable." };
  }

  if (document.status !== "pending") {
    return {
      success: false,
      error: "Seuls les documents en attente peuvent être retirés.",
    };
  }

  const { error: deleteError } = await supabase
    .from("worker_documents")
    .delete()
    .eq("id", documentId);

  if (deleteError) {
    return { success: false, error: "Impossible de supprimer ce document." };
  }

  await supabase.storage.from(BUCKET).remove([document.storage_path]);

  revalidatePath("/worker/documents");
  revalidatePath("/worker");

  return { success: true, data: undefined };
}

/**
 * Génère une URL signée temporaire pour visualiser un document privé.
 * La policy RLS de storage.objects garantit que seul le propriétaire ou
 * un admin peut effectivement obtenir cette URL — voir migration Storage.
 */
export async function getSignedDocumentUrlAction(
  documentId: string,
): Promise<ActionResult<string>> {
  const supabase = await createClient();

  const { data: document } = await supabase
    .from("worker_documents")
    .select("storage_path")
    .eq("id", documentId)
    .single();

  if (!document) {
    return { success: false, error: "Document introuvable ou accès refusé." };
  }

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(document.storage_path, SIGNED_URL_TTL_SECONDS);

  if (error || !data) {
    return { success: false, error: "Impossible de générer le lien du document." };
  }

  return { success: true, data: data.signedUrl };
}
