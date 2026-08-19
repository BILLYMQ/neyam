"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { ACTIVE_COMPANY_COOKIE, listCompanyMemberships } from "@/lib/auth/company";
import type { ActionResult } from "@/types";

export async function switchActiveCompanyAction(companyId: string): Promise<ActionResult> {
  const { memberships } = await listCompanyMemberships();
  const match = memberships.find((m) => m.companyId === companyId);

  if (!match) {
    return { success: false, error: "Vous n'appartenez pas à cette entreprise." };
  }

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_COMPANY_COOKIE, companyId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  revalidatePath("/entreprise", "layout");

  return { success: true, data: undefined };
}
