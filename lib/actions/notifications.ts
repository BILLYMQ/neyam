"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

export async function markNotificationReadAction(notificationId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Vous devez être connecté." };
  }

  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", notificationId)
    .eq("profile_id", user.id)
    .is("read_at", null);

  if (error) {
    return { success: false, error: "Impossible de mettre à jour la notification." };
  }

  revalidatePath("/worker/notifications");
  revalidatePath("/client");
  revalidatePath("/admin");

  return { success: true, data: undefined };
}
