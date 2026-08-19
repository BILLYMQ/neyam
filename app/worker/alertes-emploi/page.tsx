import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { CreateJobAlertForm } from "@/components/jobs/create-job-alert-form";
import { JobAlertRow } from "@/components/jobs/job-alert-row";
import type { JobAlert, ServiceCategory, Skill } from "@/types";

export const metadata: Metadata = { title: "Alertes emploi" };

export default async function WorkerJobAlertsPage() {
  const profile = await requireRole("worker", "/worker/alertes-emploi");
  const supabase = await createClient();

  const [{ data: alerts }, { data: categories }, { data: skills }] = await Promise.all([
    supabase.from("job_alerts").select("*").eq("profile_id", profile.id).order("created_at", { ascending: false }),
    supabase.from("service_categories").select("*").eq("is_active", true).order("name"),
    supabase.from("skills").select("*").eq("is_active", true).order("name"),
  ]);

  const alertList = (alerts ?? []) as JobAlert[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Alertes emploi</h1>
        <p className="mt-1 text-sm text-slate-500">
          Soyez averti dès qu&apos;une offre correspondant à vos critères est publiée.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardContent>
              {alertList.length === 0 ? (
                <EmptyState
                  title="Aucune alerte créée."
                  description="Créez une alerte pour être notifié dès qu'une offre correspondante est publiée."
                />
              ) : (
                alertList.map((alert) => <JobAlertRow key={alert.id} alert={alert} />)
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Créer une alerte</h2>
            <div className="mt-4">
              <CreateJobAlertForm
                categories={(categories ?? []) as ServiceCategory[]}
                skills={(skills ?? []) as Skill[]}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
