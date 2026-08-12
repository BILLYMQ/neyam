"use server";

import { createClient } from "@/lib/supabase/server";
import type { ActionResult, MissionLocation } from "@/types";

export async function startLocationShareAction(
  missionId: string,
  latitude: number,
  longitude: number,
): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("start_location_share", {
    p_mission_id: missionId,
    p_lat: latitude,
    p_lng: longitude,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible de démarrer le partage de position." };
  }

  return { success: true, data };
}

export async function updateLocationShareAction(
  missionId: string,
  latitude: number,
  longitude: number,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_location_share", {
    p_mission_id: missionId,
    p_lat: latitude,
    p_lng: longitude,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de mettre à jour la position." };
  }

  return { success: true, data: undefined };
}

export async function stopLocationShareAction(missionId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("stop_location_share", {
    p_mission_id: missionId,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible d'arrêter le partage de position." };
  }

  return { success: true, data: undefined };
}

export async function getMissionLocationAction(missionId: string): Promise<ActionResult<MissionLocation | null>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_mission_location", {
    p_mission_id: missionId,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de récupérer la position." };
  }

  return { success: true, data: data?.[0] ?? null };
}
