"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { workerProfileSchema } from "@/lib/validations/profile";
import type { ActionResult } from "@/types";

export async function updateWorkerProfileAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = workerProfileSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    phone: formData.get("phone"),
    city: formData.get("city"),
    district: formData.get("district"),
    professionalTitle: formData.get("professionalTitle"),
    bio: formData.get("bio"),
    yearsExperience: formData.get("yearsExperience") || undefined,
    canTravel: formData.get("canTravel") === "on",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Vous devez être connecté." };
  }

  const data = parsed.data;

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      first_name: data.firstName,
      last_name: data.lastName,
      phone: data.phone,
      city: data.city,
      district: data.district || null,
    })
    .eq("id", user.id);

  if (profileError) {
    return { success: false, error: "Impossible de mettre à jour le profil." };
  }

  const { error: workerError } = await supabase
    .from("workers")
    .update({
      professional_title: data.professionalTitle,
      bio: data.bio || null,
      years_experience: data.yearsExperience ?? null,
      can_travel: data.canTravel,
    })
    .eq("profile_id", user.id);

  if (workerError) {
    return {
      success: false,
      error: "Impossible de mettre à jour les informations professionnelles.",
    };
  }

  revalidatePath("/worker");
  revalidatePath("/worker/profil");

  return { success: true, data: undefined };
}
