"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { recordPaymentSchema } from "@/lib/validations/finance";
import type { ActionResult } from "@/types";

/**
 * Enregistrement ADMINISTRATIF d'un paiement — jamais initié par le client
 * ou le worker. Correspond au mode « paiement enregistré manuellement » de
 * la Phase 3 : aucune intégration réelle Orange Money / MTN MoMo n'existe
 * encore, l'admin constate le paiement reçu hors plateforme et le
 * consigne ici. Toute la logique financière (commission, revenu, facture,
 * anti double-paiement) est appliquée par la fonction SQL `record_payment`.
 */
export async function recordPaymentAction(
  _prev: ActionResult<string> | null,
  formData: FormData,
): Promise<ActionResult<string>> {
  const parsed = recordPaymentSchema.safeParse({
    missionId: formData.get("missionId"),
    method: formData.get("method"),
    amount: formData.get("amount"),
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

  const { missionId, method, amount, externalReference, comment } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("record_payment", {
    p_mission_id: missionId,
    p_method: method,
    p_amount: amount,
    p_external_reference: externalReference || null,
    p_comment: comment || null,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible d'enregistrer ce paiement." };
  }

  revalidatePath(`/admin/missions/${missionId}`);
  revalidatePath("/admin/paiements");
  revalidatePath("/admin/revenus");
  revalidatePath("/client/paiements");
  revalidatePath("/worker/revenus");

  return { success: true, data };
}
