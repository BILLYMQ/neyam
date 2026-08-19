"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult, EmploymentType, WorkplaceType } from "@/types";

export async function createJobAlertAction(
  _prev: ActionResult<string> | null,
  formData: FormData,
): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_job_alert", {
    p_job_title_keyword: (formData.get("jobTitleKeyword") as string) || null,
    p_category_id: (formData.get("categoryId") as string) || null,
    p_skill_id: (formData.get("skillId") as string) || null,
    p_city: (formData.get("city") as string) || null,
    p_employment_type: (formData.get("employmentType") as EmploymentType) || null,
    p_workplace_type: (formData.get("workplaceType") as WorkplaceType) || null,
    p_minimum_salary: formData.get("minimumSalary") ? Number(formData.get("minimumSalary")) : null,
    p_frequency: (formData.get("frequency") as string) || "daily",
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible de créer cette alerte." };
  }

  revalidatePath("/worker/alertes-emploi");

  return { success: true, data };
}

export async function updateJobAlertStatusAction(alertId: string, isActive: boolean): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_job_alert_status", {
    p_alert_id: alertId,
    p_is_active: isActive,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de mettre à jour cette alerte." };
  }

  revalidatePath("/worker/alertes-emploi");

  return { success: true, data: undefined };
}

export async function deleteJobAlertAction(alertId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_job_alert", { p_alert_id: alertId });

  if (error) {
    return { success: false, error: error.message || "Impossible de supprimer cette alerte." };
  }

  revalidatePath("/worker/alertes-emploi");

  return { success: true, data: undefined };
}
