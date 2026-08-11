"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { addWorkerSkillSchema } from "@/lib/validations/skills";
import type { ActionResult } from "@/types";

async function getOwnWorkerId(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<string | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: worker } = await supabase
    .from("workers")
    .select("id")
    .eq("profile_id", user.id)
    .single();

  return worker?.id ?? null;
}

export async function addWorkerSkillAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = addWorkerSkillSchema.safeParse({
    skillId: formData.get("skillId"),
    experienceLevel: formData.get("experienceLevel"),
    yearsExperience: formData.get("yearsExperience") || undefined,
    isPrimary: formData.get("isPrimary") === "on",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const supabase = await createClient();
  const workerId = await getOwnWorkerId(supabase);

  if (!workerId) {
    return { success: false, error: "Profil travailleur introuvable." };
  }

  const { skillId, experienceLevel, yearsExperience, isPrimary } = parsed.data;

  // Une seule compétence principale par travailleur : on désactive
  // d'abord les autres avant d'insérer (contrainte garantie en base par
  // un index unique partiel, cf. migration ..._tables.sql).
  if (isPrimary) {
    await supabase
      .from("worker_skills")
      .update({ is_primary: false })
      .eq("worker_id", workerId)
      .eq("is_primary", true);
  }

  const { error } = await supabase.from("worker_skills").insert({
    worker_id: workerId,
    skill_id: skillId,
    experience_level: experienceLevel,
    years_experience: yearsExperience ?? null,
    is_primary: isPrimary,
  });

  if (error) {
    const message = error.code === "23505"
      ? "Cette compétence est déjà dans votre liste."
      : "Impossible d'ajouter cette compétence.";
    return { success: false, error: message };
  }

  revalidatePath("/worker/competences");
  revalidatePath("/worker");

  return { success: true, data: undefined };
}

export async function setPrimarySkillAction(
  workerSkillId: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const workerId = await getOwnWorkerId(supabase);

  if (!workerId) {
    return { success: false, error: "Profil travailleur introuvable." };
  }

  await supabase
    .from("worker_skills")
    .update({ is_primary: false })
    .eq("worker_id", workerId)
    .eq("is_primary", true);

  const { error } = await supabase
    .from("worker_skills")
    .update({ is_primary: true })
    .eq("id", workerSkillId)
    .eq("worker_id", workerId);

  if (error) {
    return { success: false, error: "Impossible de définir cette compétence principale." };
  }

  revalidatePath("/worker/competences");
  revalidatePath("/worker");

  return { success: true, data: undefined };
}

export async function removeWorkerSkillAction(
  workerSkillId: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const workerId = await getOwnWorkerId(supabase);

  if (!workerId) {
    return { success: false, error: "Profil travailleur introuvable." };
  }

  const { error } = await supabase
    .from("worker_skills")
    .delete()
    .eq("id", workerSkillId)
    .eq("worker_id", workerId);

  if (error) {
    return { success: false, error: "Impossible de supprimer cette compétence." };
  }

  revalidatePath("/worker/competences");
  revalidatePath("/worker");

  return { success: true, data: undefined };
}
