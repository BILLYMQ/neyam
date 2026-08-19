"use server";

import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

export async function logAdminJobConversationAccessAction(
  conversationId: string,
  reason: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("log_admin_job_conversation_access", {
    p_conversation_id: conversationId,
    p_reason: reason,
  });

  if (error) {
    return { success: false, error: error.message || "Accès refusé." };
  }

  return { success: true, data: undefined };
}
