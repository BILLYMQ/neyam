"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

export async function createSavedSearchAction(
  companyId: string,
  name: string,
  filters: Record<string, unknown>,
): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_saved_search", {
    p_company_id: companyId,
    p_name: name,
    p_filters: filters,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible d'enregistrer cette recherche." };
  }

  revalidatePath("/entreprise/candidats");

  return { success: true, data };
}

export async function deleteSavedSearchAction(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_saved_search", { p_id: id });

  if (error) {
    return { success: false, error: error.message || "Impossible de supprimer cette recherche." };
  }

  revalidatePath("/entreprise/candidats");

  return { success: true, data: undefined };
}

export async function createTalentListAction(companyId: string, name: string): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_talent_list", {
    p_company_id: companyId,
    p_name: name,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible de créer cette liste." };
  }

  revalidatePath("/entreprise/candidats");

  return { success: true, data };
}

export async function addTalentListMemberAction(listId: string, workerId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("add_talent_list_member", {
    p_list_id: listId,
    p_worker_id: workerId,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible d'ajouter ce candidat à la liste." };
  }

  revalidatePath("/entreprise/candidats");

  return { success: true, data: undefined };
}

export async function deleteTalentListAction(listId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_talent_list", { p_list_id: listId });

  if (error) {
    return { success: false, error: error.message || "Impossible de supprimer cette liste." };
  }

  revalidatePath("/entreprise/candidats");

  return { success: true, data: undefined };
}
