"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { addCompanyMemberSchema, createCompanySchema } from "@/lib/validations/companies";
import { generateCompanySlug } from "@/lib/jobs/slug";
import type { ActionResult, CompanyMemberRole, CompanyVerificationStatus } from "@/types";

export async function createCompanyAction(
  _prev: ActionResult<string> | null,
  formData: FormData,
): Promise<ActionResult<string>> {
  const parsed = createCompanySchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    industry: formData.get("industry"),
    registrationNumber: formData.get("registrationNumber"),
    city: formData.get("city"),
    district: formData.get("district"),
    address: formData.get("address"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    website: formData.get("website"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const { name, description, industry, registrationNumber, city, district, address, phone, email, website } =
    parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_company", {
    p_name: name,
    p_slug: generateCompanySlug(name),
    p_description: description || null,
    p_industry: industry || null,
    p_registration_number: registrationNumber || null,
    p_city: city || null,
    p_district: district || null,
    p_address: address || null,
    p_phone: phone || null,
    p_email: email || null,
    p_website: website || null,
    p_logo_path: null,
  });

  if (error || !data) {
    return { success: false, error: error?.message || "Impossible de créer cette entreprise." };
  }

  revalidatePath("/entreprise");

  return { success: true, data };
}

export async function verifyCompanyAction(
  companyId: string,
  status: CompanyVerificationStatus,
  note?: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("verify_company", {
    p_company_id: companyId,
    p_status: status,
    p_note: note || null,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de mettre à jour cette entreprise." };
  }

  revalidatePath("/admin/entreprises");
  revalidatePath(`/admin/entreprises/${companyId}`);

  return { success: true, data: undefined };
}

export async function addCompanyMemberAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = addCompanyMemberSchema.safeParse({
    companyId: formData.get("companyId"),
    email: formData.get("email"),
    role: formData.get("role") || "recruiter",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs du formulaire.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const { companyId, email, role } = parsed.data;
  const supabase = await createClient();

  const { data: found, error: lookupError } = await supabase
    .rpc("find_profile_id_by_email", { p_email: email })
    .maybeSingle();

  if (lookupError || !found) {
    return { success: false, error: "Aucun compte NEYAM actif ne correspond à cet e-mail." };
  }

  const { error } = await supabase.rpc("add_company_member", {
    p_company_id: companyId,
    p_profile_id: found.id,
    p_role: role,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible d'ajouter ce membre." };
  }

  revalidatePath(`/entreprise/parametres`);

  return { success: true, data: undefined };
}

export async function removeCompanyMemberAction(
  companyId: string,
  profileId: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("remove_company_member", {
    p_company_id: companyId,
    p_profile_id: profileId,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de retirer ce membre." };
  }

  revalidatePath(`/entreprise/parametres`);

  return { success: true, data: undefined };
}

export async function updateCompanyMemberRoleAction(
  companyId: string,
  profileId: string,
  role: CompanyMemberRole,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("add_company_member", {
    p_company_id: companyId,
    p_profile_id: profileId,
    p_role: role,
  });

  if (error) {
    return { success: false, error: error.message || "Impossible de modifier ce rôle." };
  }

  revalidatePath(`/entreprise/parametres`);

  return { success: true, data: undefined };
}
