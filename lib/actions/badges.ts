"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  issueBadgeSchema,
  setBadgePhysicalStatusSchema,
  setBadgeStatusSchema,
} from "@/lib/validations/badges";
import type { ActionResult } from "@/types";

export async function issueBadgeAction(workerId: string): Promise<ActionResult<string>> {
  const parsed = issueBadgeSchema.safeParse({ workerId });
  if (!parsed.success) return { success: false, error: "Requête invalide." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("issue_badge", { p_worker_id: parsed.data.workerId });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible d'émettre ce badge." };
  }

  revalidatePath("/admin/badges");
  revalidatePath("/worker/badge");
  return { success: true, data };
}

export async function setBadgeStatusAction(
  badgeId: string,
  status: "pending" | "active" | "suspended" | "expired" | "revoked" | "lost",
  reason?: string,
): Promise<ActionResult> {
  const parsed = setBadgeStatusSchema.safeParse({ badgeId, status, reason });
  if (!parsed.success) return { success: false, error: "Requête invalide." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_badge_status", {
    p_badge_id: parsed.data.badgeId,
    p_status: parsed.data.status,
    p_reason: parsed.data.reason || null,
  });

  if (error) return { success: false, error: error.message || "Impossible de mettre à jour ce badge." };

  revalidatePath("/admin/badges");
  revalidatePath("/worker/badge");
  return { success: true, data: undefined };
}

export async function setBadgePhysicalStatusAction(
  badgeId: string,
  status: "digital_only" | "physical_requested" | "printing" | "ready" | "delivered",
): Promise<ActionResult> {
  const parsed = setBadgePhysicalStatusSchema.safeParse({ badgeId, status });
  if (!parsed.success) return { success: false, error: "Requête invalide." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_badge_physical_status", {
    p_badge_id: parsed.data.badgeId,
    p_status: parsed.data.status,
  });

  if (error) return { success: false, error: error.message || "Impossible de mettre à jour la carte physique." };

  revalidatePath("/admin/badges");
  revalidatePath("/worker/badge");
  return { success: true, data: undefined };
}
