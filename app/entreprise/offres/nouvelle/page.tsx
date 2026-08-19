import type { Metadata } from "next";
import { requireCompanyContext } from "@/lib/auth/company";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateJobPostForm } from "@/components/company/create-job-post-form";
import type { ServiceCategory } from "@/types";

export const metadata: Metadata = { title: "Publier une offre" };

export default async function NewJobPostPage() {
  const ctx = await requireCompanyContext();
  const supabase = await createClient();

  const { data: categories } = await supabase
    .from("service_categories")
    .select("*")
    .eq("is_active", true)
    .order("name");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Publier une offre d&apos;emploi</h1>
        <p className="mt-1 text-sm text-slate-500">
          L&apos;offre sera créée en brouillon. Vous pourrez ajouter des compétences et des questions
          avant de la publier.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Détails de l&apos;offre</CardTitle>
        </CardHeader>
        <CardContent>
          <CreateJobPostForm companyId={ctx.companyId} categories={(categories ?? []) as ServiceCategory[]} />
        </CardContent>
      </Card>
    </div>
  );
}
