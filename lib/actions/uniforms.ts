"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  createUniformOrderSchema,
  createUniformProductSchema,
  recordUniformPaymentSchema,
  updateUniformOrderStatusSchema,
} from "@/lib/validations/uniforms";
import type { ActionResult } from "@/types";

async function requireAdminProfile(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<Extract<ActionResult, { success: false }> | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Vous devez être connecté." };

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile || profile.role !== "admin") {
    return { success: false, error: "Action réservée aux administrateurs." };
  }
  return null;
}

export async function createUniformProductAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = createUniformProductSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    category: formData.get("category"),
    price: formData.get("price") || undefined,
    sizes: formData.get("sizes"),
    isActive: formData.get("isActive") !== "off",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const supabase = await createClient();
  const guardError = await requireAdminProfile(supabase);
  if (guardError) return guardError;

  const data = parsed.data;
  const sizes = data.sizes
    ? data.sizes.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const { error } = await supabase.from("uniform_products").insert({
    name: data.name,
    description: data.description || null,
    category: data.category || null,
    price: data.price ?? null,
    sizes,
    is_active: data.isActive,
  });

  if (error) return { success: false, error: "Impossible de créer ce produit." };

  revalidatePath("/admin/tenues");
  revalidatePath("/worker/tenues");
  return { success: true, data: undefined };
}

export async function createUniformOrderAction(
  items: { productId: string; quantity: number; size?: string }[],
): Promise<ActionResult<string>> {
  const parsed = createUniformOrderSchema.safeParse({ items });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Commande invalide." };
  }

  const supabase = await createClient();
  const payload = parsed.data.items.map((item) => ({
    product_id: item.productId,
    quantity: item.quantity,
    size: item.size || null,
  }));

  const { data, error } = await supabase.rpc("create_uniform_order", { p_items: payload });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible de créer cette commande." };
  }

  revalidatePath("/worker/tenues");
  revalidatePath("/admin/tenues");
  return { success: true, data };
}

export async function updateUniformOrderStatusAction(
  orderId: string,
  status: "pending" | "confirmed" | "preparing" | "ready" | "delivered" | "cancelled",
): Promise<ActionResult> {
  const parsed = updateUniformOrderStatusSchema.safeParse({ orderId, status });
  if (!parsed.success) return { success: false, error: "Requête invalide." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("update_uniform_order_status", {
    p_order_id: parsed.data.orderId,
    p_status: parsed.data.status,
  });

  if (error) return { success: false, error: error.message || "Impossible de mettre à jour cette commande." };

  revalidatePath("/admin/tenues");
  revalidatePath("/worker/tenues");
  return { success: true, data: undefined };
}

export async function recordUniformPaymentAction(
  orderId: string,
  method: "cash" | "orange_money" | "mtn_momo" | "bank_transfer" | "card" | "other",
  externalReference?: string,
): Promise<ActionResult> {
  const parsed = recordUniformPaymentSchema.safeParse({ orderId, method, externalReference });
  if (!parsed.success) return { success: false, error: "Requête invalide." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("record_uniform_payment", {
    p_order_id: parsed.data.orderId,
    p_method: parsed.data.method,
    p_external_reference: parsed.data.externalReference || null,
  });

  if (error) return { success: false, error: error.message || "Impossible d'enregistrer ce paiement." };

  revalidatePath("/admin/tenues");
  revalidatePath("/worker/tenues");
  return { success: true, data: undefined };
}
