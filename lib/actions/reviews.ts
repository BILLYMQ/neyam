"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { submitReviewSchema } from "@/lib/validations/finance";
import type { ActionResult } from "@/types";

export async function submitReviewAction(
  _prev: ActionResult<string> | null,
  formData: FormData,
): Promise<ActionResult<string>> {
  const parsed = submitReviewSchema.safeParse({
    missionId: formData.get("missionId"),
    reviewedProfileId: formData.get("reviewedProfileId"),
    rating: formData.get("rating"),
    comment: formData.get("comment"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.flatten().fieldErrors.rating?.[0] ??
        "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const { missionId, reviewedProfileId, rating, comment } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("submit_review", {
    p_mission_id: missionId,
    p_reviewed_profile_id: reviewedProfileId,
    p_rating: rating,
    p_comment: comment || null,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible d'enregistrer cette évaluation." };
  }

  revalidatePath("/worker/missions");
  revalidatePath("/client/missions");
  revalidatePath("/worker/evaluations");
  revalidatePath("/client/evaluations");

  return { success: true, data };
}
