import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { JobPreferencesForm } from "@/components/jobs/job-preferences-form";
import type { JobPreferences } from "@/types";

export const metadata: Metadata = { title: "Préférences d'emploi" };

export default async function JobPreferencesPage() {
  const profile = await requireRole("worker", "/worker/preferences-emploi");
  const supabase = await createClient();

  const { data: worker } = await supabase
    .from("workers")
    .select("id")
    .eq("profile_id", profile.id)
    .single();

  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const { data: preferences } = await supabase
    .from("job_preferences")
    .select("*")
    .eq("worker_id", worker.id)
    .maybeSingle();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Préférences d&apos;emploi</h1>
        <p className="mt-1 text-sm text-slate-500">
          Ces préférences déterminent quelles offres vous sont recommandées et si les entreprises
          peuvent vous trouver dans la recherche de candidats.
        </p>
      </div>

      <Card>
        <CardContent>
          <JobPreferencesForm preferences={preferences as JobPreferences | null} />
        </CardContent>
      </Card>
    </div>
  );
}
