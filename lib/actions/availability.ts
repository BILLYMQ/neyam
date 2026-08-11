"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  addAvailabilitySlotSchema,
  updateLocationSchema,
  updatePresenceSchema,
} from "@/lib/validations/availability";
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

export async function addAvailabilitySlotAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = addAvailabilitySlotSchema.safeParse({
    weekday: formData.get("weekday"),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Créneau invalide.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const supabase = await createClient();
  const workerId = await getOwnWorkerId(supabase);
  if (!workerId) {
    return { success: false, error: "Profil travailleur introuvable." };
  }

  const { weekday, startTime, endTime } = parsed.data;
  const { error } = await supabase.from("availability_slots").insert({
    worker_id: workerId,
    weekday,
    start_time: `${startTime}:00`,
    end_time: `${endTime}:00`,
  });

  if (error) {
    return { success: false, error: "Impossible d'ajouter ce créneau." };
  }

  revalidatePath("/worker/disponibilites");
  return { success: true, data: undefined };
}

export async function removeAvailabilitySlotAction(slotId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const workerId = await getOwnWorkerId(supabase);
  if (!workerId) {
    return { success: false, error: "Profil travailleur introuvable." };
  }

  const { error } = await supabase
    .from("availability_slots")
    .delete()
    .eq("id", slotId)
    .eq("worker_id", workerId);

  if (error) {
    return { success: false, error: "Impossible de supprimer ce créneau." };
  }

  revalidatePath("/worker/disponibilites");
  return { success: true, data: undefined };
}

export async function updatePresenceAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = updatePresenceSchema.safeParse({ status: formData.get("status") });

  if (!parsed.success) {
    return { success: false, error: "Statut invalide." };
  }

  const supabase = await createClient();
  const workerId = await getOwnWorkerId(supabase);
  if (!workerId) {
    return { success: false, error: "Profil travailleur introuvable." };
  }

  const { error } = await supabase
    .from("worker_presence")
    .upsert({ worker_id: workerId, status: parsed.data.status }, { onConflict: "worker_id" });

  if (error) {
    return { success: false, error: "Impossible de mettre à jour votre statut." };
  }

  revalidatePath("/worker/disponibilites");
  revalidatePath("/worker");
  return { success: true, data: undefined };
}

export async function updateLocationAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = updateLocationSchema.safeParse({
    city: formData.get("city"),
    district: formData.get("district"),
    latitude: formData.get("latitude") || undefined,
    longitude: formData.get("longitude") || undefined,
    travelRadiusKm: formData.get("travelRadiusKm") || undefined,
    acceptsTravel: formData.get("acceptsTravel") === "on",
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

  const { city, district, latitude, longitude, travelRadiusKm, acceptsTravel } = parsed.data;

  const { error } = await supabase.from("worker_locations").upsert(
    {
      worker_id: workerId,
      city: city || null,
      district: district || null,
      latitude: latitude ?? null,
      longitude: longitude ?? null,
      travel_radius_km: travelRadiusKm ?? null,
      accepts_travel: acceptsTravel,
    },
    { onConflict: "worker_id" },
  );

  if (error) {
    return { success: false, error: "Impossible d'enregistrer votre zone d'intervention." };
  }

  revalidatePath("/worker/disponibilites");
  return { success: true, data: undefined };
}
