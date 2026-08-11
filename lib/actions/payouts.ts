"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { recordPayoutSchema, setEarningHoldSchema } from "@/lib/validations/finance";
import type { ActionResult } from "@/types";

/**
 * Verse administrativement à un professionnel tous ses revenus `available`.
 * Réclamation atomique côté SQL (`record_payout`) : deux appels concurrents
 * ne peuvent jamais verser deux fois le même revenu.
 */
export async function recordPayoutAction(
  _prev: ActionResult<string> | null,
  formData: FormData,
): Promise<ActionResult<string>> {
  const parsed = recordPayoutSchema.safeParse({
    workerId: formData.get("workerId"),
    method: formData.get("method"),
    destinationMasked: formData.get("destinationMasked"),
    externalReference: formData.get("externalReference"),
    comment: formData.get("comment"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const { workerId, method, destinationMasked, externalReference, comment } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("record_payout", {
    p_worker_id: workerId,
    p_method: method,
    p_destination_masked: destinationMasked || null,
    p_external_reference: externalReference || null,
    p_comment: comment || null,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible d'effectuer ce versement." };
  }

  revalidatePath("/admin/versements");
  revalidatePath("/admin/revenus");
  revalidatePath("/worker/revenus");

  return { success: true, data };
}

export async function setEarningHoldAction(
  missionId: string,
  hold: boolean,
  reason?: string,
): Promise<ActionResult> {
  const parsed = setEarningHoldSchema.safeParse({ missionId, hold, reason });
  if (!parsed.success) {
    return { success: false, error: "Requête invalide." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_earning_hold", {
    p_mission_id: parsed.data.missionId,
    p_hold: parsed.data.hold,
    p_reason: parsed.data.reason || null,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de mettre à jour ce revenu." };
  }

  revalidatePath("/admin/revenus");
  revalidatePath("/worker/revenus");

  return { success: true, data: undefined };
}
