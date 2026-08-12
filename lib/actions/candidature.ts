"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { computeProfileCompletion } from "@/lib/workers/completion";
import type { ActionResult, Profile, Worker, WorkerDocument, WorkerSkill } from "@/types";

/**
 * Soumet la candidature du worker à NEYAM. Revérifie systématiquement les
 * conditions côté serveur (jamais uniquement côté UI) : informations
 * personnelles, titre professionnel, compétence principale, CV, pièce
 * d'identité. Le passage à verification_status='pending' est en plus
 * protégé par le trigger guard_worker_update() en base.
 */
export async function submitWorkerCandidacyAction(): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Vous devez être connecté." };
  }

  const [{ data: profile }, { data: worker }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("workers").select("*").eq("profile_id", user.id).single(),
  ]);

  if (!profile || !worker) {
    return { success: false, error: "Profil introuvable." };
  }

  if (worker.verification_status === "pending") {
    return { success: false, error: "Votre candidature est déjà en attente de vérification." };
  }

  if (worker.verification_status === "verified") {
    return { success: false, error: "Votre profil est déjà vérifié." };
  }

  const [{ data: skills }, { data: documents }] = await Promise.all([
    supabase.from("worker_skills").select("*").eq("worker_id", worker.id),
    supabase.from("worker_documents").select("*").eq("worker_id", worker.id),
  ]);

  const completion = computeProfileCompletion({
    profile: profile as Profile,
    worker: worker as Worker,
    skills: (skills ?? []) as WorkerSkill[],
    documents: (documents ?? []) as WorkerDocument[],
  });

  if (!completion.isReadyToSubmit) {
    const missing = completion.items
      .filter((item) => item.key !== "submitted" && !item.done)
      .map((item) => item.label)
      .join(", ");
    return {
      success: false,
      error: `Votre profil est incomplet. Il manque : ${missing}.`,
    };
  }

  const { error } = await supabase
    .from("workers")
    .update({ verification_status: "pending" })
    .eq("id", worker.id);

  if (error) {
    return { success: false, error: "Impossible de soumettre votre candidature." };
  }

  revalidatePath("/worker");

  return { success: true, data: undefined };
}
