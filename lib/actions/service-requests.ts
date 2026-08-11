"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  createServiceRequestSchema,
  MAX_REQUEST_IMAGES,
  uploadRequestImageSchema,
} from "@/lib/validations/service-requests";
import type { ActionResult } from "@/types";

const BUCKET = "service-request-images";
const SIGNED_URL_TTL_SECONDS = 120;

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9.\-_]/g, "_").slice(-100);
}

export async function createServiceRequestAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = createServiceRequestSchema.safeParse({
    categoryId: formData.get("categoryId"),
    title: formData.get("title"),
    description: formData.get("description"),
    address: formData.get("address"),
    city: formData.get("city"),
    district: formData.get("district"),
    preferredDate: formData.get("preferredDate"),
    preferredTime: formData.get("preferredTime"),
    urgency: formData.get("urgency"),
    estimatedBudget: formData.get("estimatedBudget") || undefined,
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

  const { data: request, error: insertError } = await supabase
    .from("service_requests")
    .insert({
      client_id: user.id,
      category_id: data.categoryId,
      title: data.title,
      description: data.description || null,
      address: data.address || null,
      city: data.city,
      district: data.district || null,
      preferred_date: data.preferredDate || null,
      preferred_time: data.preferredTime ? `${data.preferredTime}:00` : null,
      urgency: data.urgency,
      estimated_budget: data.estimatedBudget ?? null,
    })
    .select("id")
    .single();

  if (insertError || !request) {
    return { success: false, error: "Impossible de créer votre demande." };
  }

  const photos = formData.getAll("photos").filter(
    (item): item is File => item instanceof File && item.size > 0,
  );

  for (const file of photos.slice(0, MAX_REQUEST_IMAGES)) {
    const fileCheck = uploadRequestImageSchema.safeParse({ file });
    if (!fileCheck.success) continue;

    const path = `${user.id}/${request.id}/${Date.now()}-${sanitizeFileName(file.name)}`;
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false });

    if (!uploadError) {
      await supabase.from("service_request_images").insert({
        request_id: request.id,
        storage_path: path,
      });
    }
  }

  const { error: submitError } = await supabase.rpc("submit_service_request", {
    p_request_id: request.id,
  });

  if (submitError) {
    return {
      success: false,
      error: submitError.message || "Impossible de soumettre votre demande.",
    };
  }

  revalidatePath("/client/demandes");
  revalidatePath("/client");
  redirect(`/client/demandes/${request.id}`);
}

export async function cancelServiceRequestAction(
  requestId: string,
  reason?: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_service_request", {
    p_request_id: requestId,
    p_reason: reason || null,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible d'annuler cette demande." };
  }

  revalidatePath("/client/demandes");
  revalidatePath(`/client/demandes/${requestId}`);
  revalidatePath("/admin/demandes");
  return { success: true, data: undefined };
}

export async function getSignedRequestImageUrlAction(
  imageId: string,
): Promise<ActionResult<string>> {
  const supabase = await createClient();

  const { data: image } = await supabase
    .from("service_request_images")
    .select("storage_path")
    .eq("id", imageId)
    .single();

  if (!image) {
    return { success: false, error: "Image introuvable ou accès refusé." };
  }

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(image.storage_path, SIGNED_URL_TTL_SECONDS);

  if (error || !data) {
    return { success: false, error: "Impossible de générer le lien de l'image." };
  }

  return { success: true, data: data.signedUrl };
}
