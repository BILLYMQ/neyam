"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult, MissionStatus } from "@/types";

export async function assignWorkerToRequestAction(
  requestId: string,
  workerId: string,
): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("assign_worker_to_request", {
    p_request_id: requestId,
    p_worker_id: workerId,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible d'affecter ce travailleur." };
  }

  revalidatePath(`/admin/demandes/${requestId}`);
  revalidatePath("/admin/demandes");
  revalidatePath("/admin/missions");

  return { success: true, data };
}

export async function respondToMissionAction(
  missionId: string,
  accept: boolean,
  reason?: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("respond_to_mission", {
    p_mission_id: missionId,
    p_accept: accept,
    p_reason: reason || null,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de répondre à cette mission." };
  }

  revalidatePath("/worker/missions");
  revalidatePath("/worker");
  revalidatePath("/admin/missions");

  return { success: true, data: undefined };
}

export async function updateMissionProgressAction(
  missionId: string,
  newStatus: MissionStatus,
  notes?: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_mission_progress", {
    p_mission_id: missionId,
    p_new_status: newStatus,
    p_notes: notes || null,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de mettre à jour la mission." };
  }

  revalidatePath("/worker/missions");
  revalidatePath("/client/demandes");
  revalidatePath("/client/missions");
  revalidatePath("/admin/missions");

  return { success: true, data: undefined };
}

export async function cancelMissionAction(
  missionId: string,
  reason?: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_mission", {
    p_mission_id: missionId,
    p_reason: reason || null,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible d'annuler cette mission." };
  }

  revalidatePath("/worker/missions");
  revalidatePath("/client/demandes");
  revalidatePath("/client/missions");
  revalidatePath("/admin/missions");
  revalidatePath("/admin/demandes");

  return { success: true, data: undefined };
}
