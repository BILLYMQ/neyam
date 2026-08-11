"use server";

import { createClient } from "@/lib/supabase/server";
import { contactSchema } from "@/lib/validations/profile";
import type { ActionResult } from "@/types";

export async function submitContactAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").insert(parsed.data);

  if (error) {
    return { success: false, error: "Impossible d'envoyer votre message. Réessayez." };
  }

  return { success: true, data: undefined };
}
