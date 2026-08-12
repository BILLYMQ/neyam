"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

export interface UserSettingsInput {
  language: string;
  notifyEmail: boolean;
  notifyPush: boolean;
  privacyShowPhone: boolean;
}

export async function updateUserSettingsAction(
  input: UserSettingsInput,
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Vous devez être connecté." };
  }

  const { error } = await supabase.from("user_settings").upsert({
    profile_id: user.id,
    language: input.language,
    notify_email: input.notifyEmail,
    notify_push: input.notifyPush,
    privacy_show_phone: input.privacyShowPhone,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    return { success: false, error: "Impossible d'enregistrer vos préférences." };
  }

  revalidatePath("/worker/parametres");
  revalidatePath("/client/parametres");

  return { success: true, data: undefined };
}

export async function updatePlatformSettingAction(
  key: string,
  value: unknown,
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Vous devez être connecté." };
  }

  const { error } = await supabase.from("platform_settings").upsert({
    key,
    value: value as never,
    updated_at: new Date().toISOString(),
    updated_by: user.id,
  });

  if (error) {
    return { success: false, error: "Impossible d'enregistrer ce paramètre." };
  }

  revalidatePath("/admin/parametres");

  return { success: true, data: undefined };
}
