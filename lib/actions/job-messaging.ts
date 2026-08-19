"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult, JobConversationRelatedType } from "@/types";

const ATTACHMENTS_BUCKET = "job-message-attachments";
const SIGNED_URL_TTL_SECONDS = 120;

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9.\-_]/g, "_").slice(-100);
}

export async function getOrCreateJobConversationAction(
  relatedType: JobConversationRelatedType,
  relatedId: string,
): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_or_create_job_conversation", {
    p_related_type: relatedType,
    p_related_id: relatedId,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible d'ouvrir cette conversation." };
  }

  return { success: true, data };
}

export async function sendJobMessageAction(conversationId: string, body: string): Promise<ActionResult<string>> {
  if (!body.trim()) {
    return { success: false, error: "Le message ne peut pas être vide." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("send_job_message", {
    p_conversation_id: conversationId,
    p_body: body.trim(),
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible d'envoyer ce message." };
  }

  revalidatePath("/worker/messages-emploi");
  revalidatePath("/entreprise/messages");

  return { success: true, data };
}

export async function markJobConversationReadAction(conversationId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_job_conversation_read", {
    p_conversation_id: conversationId,
  });

  if (error) {
    return { success: false, error: error.message || "Action impossible." };
  }

  return { success: true, data: undefined };
}

export async function uploadJobMessageAttachmentAction(
  conversationId: string,
  messageId: string,
  file: File,
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Vous devez être connecté." };
  }

  // Convention obligatoire pour les policies Storage : {sender_id}/{conversation_id}/{fichier}
  const path = `${user.id}/${conversationId}/${Date.now()}-${sanitizeFileName(file.name)}`;

  const { error: uploadError } = await supabase.storage
    .from(ATTACHMENTS_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    return { success: false, error: "Échec de l'envoi du fichier. Réessayez." };
  }

  const { error } = await supabase.rpc("add_job_message_attachment", {
    p_message_id: messageId,
    p_storage_path: path,
    p_file_name: file.name,
  });

  if (error) {
    await supabase.storage.from(ATTACHMENTS_BUCKET).remove([path]);
    return { success: false, error: error.message || "Impossible d'ajouter cette pièce jointe." };
  }

  return { success: true, data: undefined };
}

export async function getSignedJobAttachmentUrlAction(storagePath: string): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from(ATTACHMENTS_BUCKET)
    .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS);

  if (error || !data) {
    return { success: false, error: "Impossible de générer le lien de ce fichier." };
  }

  return { success: true, data: data.signedUrl };
}
