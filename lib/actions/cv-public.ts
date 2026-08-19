"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

export async function enableCvPublicLinkAction(): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("enable_cv_public_link");

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible d'activer le lien public." };
  }

  revalidatePath("/worker/cv");

  return { success: true, data };
}

export async function disableCvPublicLinkAction(): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("disable_cv_public_link");

  if (error) {
    return { success: false, error: error.message || "Impossible de désactiver le lien public." };
  }

  revalidatePath("/worker/cv");

  return { success: true, data: undefined };
}

export async function regenerateCvPublicLinkTokenAction(): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("regenerate_cv_public_link_token");

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible de régénérer le lien." };
  }

  revalidatePath("/worker/cv");

  return { success: true, data };
}
