import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { CreateRequestForm } from "@/components/client/create-request-form";
import type { ServiceCategory } from "@/types";

export const metadata: Metadata = { title: "Demander un service" };

export default async function ClientDemanderPage() {
  await requireRole("client", "/client/demander");
  const supabase = await createClient();

  const { data: categories } = await supabase
    .from("service_categories")
    .select("*")
    .eq("is_active", true)
    .order("name");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Demander un service</h1>
        <p className="mt-1 text-sm text-slate-500">
          Décrivez votre besoin, NEYAM vous met en relation avec un professionnel vérifié.
        </p>
      </div>

      <Card className="max-w-2xl">
        <CardContent>
          <CreateRequestForm categories={(categories ?? []) as ServiceCategory[]} />
        </CardContent>
      </Card>
    </div>
  );
}
