"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

export async function toggleFavoriteWorkerAction(
  workerId: string,
  favorite: boolean,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("toggle_favorite_worker", {
    p_worker_id: workerId,
    p_favorite: favorite,
  });

  if (error) {
    return { success: false, error: error.message || "Action impossible." };
  }

  revalidatePath("/client/favoris");
  revalidatePath("/client/trouver");

  return { success: true, data: undefined };
}
