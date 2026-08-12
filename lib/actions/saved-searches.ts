"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult, SavedSearch } from "@/types";

export async function saveSearchAction(
  name: string,
  query: Record<string, unknown>,
): Promise<ActionResult> {
  if (!name.trim()) {
    return { success: false, error: "Donnez un nom à cette recherche." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Vous devez être connecté." };
  }

  const { error } = await supabase
    .from("saved_searches")
    .insert({ profile_id: user.id, name: name.trim(), query });

  if (error) {
    return { success: false, error: "Impossible d'enregistrer cette recherche." };
  }

  revalidatePath("/client/trouver");

  return { success: true, data: undefined };
}

export async function deleteSavedSearchAction(searchId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("saved_searches").delete().eq("id", searchId);

  if (error) {
    return { success: false, error: "Impossible de supprimer cette recherche." };
  }

  revalidatePath("/client/trouver");

  return { success: true, data: undefined };
}

export async function listSavedSearchesAction(): Promise<ActionResult<SavedSearch[]>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_searches")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return { success: false, error: "Impossible de charger les recherches enregistrées." };
  }

  return { success: true, data: (data ?? []) as SavedSearch[] };
}
