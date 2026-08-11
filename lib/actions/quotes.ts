"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createQuoteSchema, respondToQuoteSchema } from "@/lib/validations/finance";
import type { ActionResult } from "@/types";

export async function createQuoteAction(
  _prev: ActionResult<string> | null,
  formData: FormData,
): Promise<ActionResult<string>> {
  const parsed = createQuoteSchema.safeParse({
    requestId: formData.get("requestId"),
    amount: formData.get("amount"),
    description: formData.get("description"),
    validUntil: formData.get("validUntil"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const { requestId, amount, description, validUntil } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_quote", {
    p_request_id: requestId,
    p_amount: amount,
    p_description: description || null,
    p_valid_until: validUntil || null,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible de créer ce devis." };
  }

  revalidatePath(`/admin/demandes/${requestId}`);
  revalidatePath("/admin/devis");

  return { success: true, data };
}

export async function respondToQuoteAction(
  quoteId: string,
  accept: boolean,
): Promise<ActionResult> {
  const parsed = respondToQuoteSchema.safeParse({ quoteId, accept });
  if (!parsed.success) {
    return { success: false, error: "Requête invalide." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("respond_to_quote", {
    p_quote_id: parsed.data.quoteId,
    p_accept: parsed.data.accept,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de répondre à ce devis." };
  }

  revalidatePath("/client/demandes");
  revalidatePath("/client/missions");

  return { success: true, data: undefined };
}
