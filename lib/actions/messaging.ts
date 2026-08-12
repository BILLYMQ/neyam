"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

const ATTACHMENTS_BUCKET = "message-attachments";

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9.\-_]/g, "_").slice(-100);
}

export async function getOrCreateConversationAction(missionId: string): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_or_create_conversation", {
    p_mission_id: missionId,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible d'ouvrir cette conversation." };
  }

  return { success: true, data };
}

export async function sendMessageAction(
  conversationId: string,
  body: string,
): Promise<ActionResult<string>> {
  if (!body.trim()) {
    return { success: false, error: "Le message ne peut pas être vide." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("send_message", {
    p_conversation_id: conversationId,
    p_body: body.trim(),
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible d'envoyer ce message." };
  }

  revalidatePath("/worker/messages");
  revalidatePath("/client/messages");

  return { success: true, data };
}

export async function markConversationReadAction(conversationId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_conversation_read", {
    p_conversation_id: conversationId,
  });

  if (error) {
    return { success: false, error: error.message || "Action impossible." };
  }

  return { success: true, data: undefined };
}

export async function uploadMessageAttachmentAction(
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

  const { error } = await supabase.rpc("add_message_attachment", {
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

const SIGNED_URL_TTL_SECONDS = 120;

export async function getSignedAttachmentUrlAction(storagePath: string): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from(ATTACHMENTS_BUCKET)
    .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS);

  if (error || !data) {
    return { success: false, error: "Impossible de générer le lien de ce fichier." };
  }

  return { success: true, data: data.signedUrl };
}
