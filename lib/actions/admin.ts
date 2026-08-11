"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { insertAuditLog } from "@/lib/actions/audit";
import {
  categorySchema,
  reviewCandidateSchema,
  reviewDocumentSchema,
} from "@/lib/validations/admin";
import type { ActionResult, Profile } from "@/types";

async function requireAdminProfile(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<{ profile: Profile } | { error: ActionResult }> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: { success: false, error: "Vous devez être connecté." } };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return { error: { success: false, error: "Action réservée aux administrateurs." } };
  }

  return { profile: profile as Profile };
}

export async function reviewCandidateAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = reviewCandidateSchema.safeParse({
    workerId: formData.get("workerId"),
    decision: formData.get("decision"),
    reason: formData.get("reason"),
  });

  if (!parsed.success) {
    return { success: false, error: "Formulaire invalide." };
  }

  const supabase = await createClient();
  const guard = await requireAdminProfile(supabase);
  if ("error" in guard) return guard.error;

  const { workerId, decision, reason } = parsed.data;

  const { data: worker } = await supabase
    .from("workers")
    .select("id, profile_id")
    .eq("id", workerId)
    .single();

  if (!worker) {
    return { success: false, error: "Candidature introuvable." };
  }

  if (decision === "approve") {
    const { error: workerError } = await supabase
      .from("workers")
      .update({ verification_status: "verified" })
      .eq("id", workerId);

    const { error: profileError } = await supabase
      .from("profiles")
      .update({ account_status: "active" })
      .eq("id", worker.profile_id);

    if (workerError || profileError) {
      return { success: false, error: "Impossible de valider ce candidat." };
    }

    await insertAuditLog(supabase, guard.profile.id, "worker_verified", "worker", workerId, {
      reason: reason || null,
    });
  } else if (decision === "reject") {
    const { error } = await supabase
      .from("workers")
      .update({ verification_status: "rejected" })
      .eq("id", workerId);

    if (error) {
      return { success: false, error: "Impossible de refuser ce candidat." };
    }

    await insertAuditLog(supabase, guard.profile.id, "worker_rejected", "worker", workerId, {
      reason: reason || null,
    });
  } else {
    // request_changes : renvoie le profil en préparation pour correction.
    const { error } = await supabase
      .from("workers")
      .update({ verification_status: "not_submitted" })
      .eq("id", workerId);

    if (error) {
      return { success: false, error: "Impossible de demander des corrections." };
    }

    await insertAuditLog(
      supabase,
      guard.profile.id,
      "worker_correction_requested",
      "worker",
      workerId,
      { reason: reason || null },
    );
  }

  revalidatePath("/admin/candidatures");
  revalidatePath(`/admin/candidatures/${workerId}`);
  revalidatePath("/admin/travailleurs");

  return { success: true, data: undefined };
}

export async function reviewDocumentAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = reviewDocumentSchema.safeParse({
    documentId: formData.get("documentId"),
    decision: formData.get("decision"),
    rejectionReason: formData.get("rejectionReason"),
  });

  if (!parsed.success) {
    return { success: false, error: "Formulaire invalide." };
  }

  const supabase = await createClient();
  const guard = await requireAdminProfile(supabase);
  if ("error" in guard) return guard.error;

  const { documentId, decision, rejectionReason } = parsed.data;

  const { error } = await supabase
    .from("worker_documents")
    .update({
      status: decision === "verify" ? "verified" : "rejected",
      verified_at: new Date().toISOString(),
      verified_by: guard.profile.id,
      rejection_reason: decision === "reject" ? rejectionReason || null : null,
    })
    .eq("id", documentId);

  if (error) {
    return { success: false, error: "Impossible de mettre à jour ce document." };
  }

  await insertAuditLog(
    supabase,
    guard.profile.id,
    decision === "verify" ? "document_verified" : "document_rejected",
    "worker_document",
    documentId,
    { reason: rejectionReason || null },
  );

  revalidatePath("/admin/documents");
  revalidatePath("/admin/candidatures");

  return { success: true, data: undefined };
}

export async function createCategoryAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    isActive: formData.get("isActive") === "on",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const supabase = await createClient();
  const guard = await requireAdminProfile(supabase);
  if ("error" in guard) return guard.error;

  const { name, slug, description, isActive } = parsed.data;

  const { error } = await supabase.from("service_categories").insert({
    name,
    slug,
    description: description || null,
    is_active: isActive,
  });

  if (error) {
    const message = error.code === "23505" ? "Ce slug existe déjà." : "Impossible de créer la catégorie.";
    return { success: false, error: message };
  }

  await insertAuditLog(supabase, guard.profile.id, "category_created", "service_category", null, {
    slug,
  });

  revalidatePath("/admin/categories");
  revalidatePath("/services");

  return { success: true, data: undefined };
}

export async function toggleCategoryActiveAction(
  categoryId: string,
  isActive: boolean,
): Promise<ActionResult> {
  const supabase = await createClient();
  const guard = await requireAdminProfile(supabase);
  if ("error" in guard) return guard.error;

  const { error } = await supabase
    .from("service_categories")
    .update({ is_active: isActive })
    .eq("id", categoryId);

  if (error) {
    return { success: false, error: "Impossible de mettre à jour la catégorie." };
  }

  await insertAuditLog(
    supabase,
    guard.profile.id,
    isActive ? "category_activated" : "category_deactivated",
    "service_category",
    categoryId,
  );

  revalidatePath("/admin/categories");
  revalidatePath("/services");

  return { success: true, data: undefined };
}
