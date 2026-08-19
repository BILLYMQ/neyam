import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { JobApplicationStatusBadge } from "@/components/ui/status-badge";
import type { Company, JobApplication, JobPost } from "@/types";

export const metadata: Metadata = { title: "Mes candidatures" };

interface ApplicationWithJob extends JobApplication {
  job_post: JobPost & { company: Pick<Company, "name"> };
}

function ApplicationList({ applications }: { applications: ApplicationWithJob[] }) {
  if (applications.length === 0) {
    return <EmptyState title="Aucune candidature dans cette catégorie." />;
  }

  return (
    <div className="space-y-3">
      {applications.map((app) => (
        <Link key={app.id} href={`/worker/candidatures/${app.id}`}>
          <Card className="transition-shadow hover:shadow-md">
            <CardContent className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">{app.job_post?.title}</p>
                <p className="mt-0.5 text-sm text-slate-500">{app.job_post?.company?.name}</p>
                {app.application_number && (
                  <p className="mt-1 text-xs text-slate-400">{app.application_number}</p>
                )}
              </div>
              <JobApplicationStatusBadge status={app.status} />
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}

export default async function WorkerApplicationsPage() {
  const profile = await requireRole("worker", "/worker/candidatures");
  const supabase = await createClient();

  const { data } = await supabase
    .from("job_applications")
    .select("*, job_post:job_posts(*, company:companies(name))")
    .eq("applicant_id", profile.id)
    .order("updated_at", { ascending: false });

  const applications = (data ?? []) as unknown as ApplicationWithJob[];

  const drafts = applications.filter((a) => a.status === "draft");
  const active = applications.filter((a) =>
    ["submitted", "under_review", "shortlisted", "interview", "finalist", "offered"].includes(a.status),
  );
  const decided = applications.filter((a) => ["hired", "rejected", "withdrawn"].includes(a.status));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Mes candidatures</h1>
        <p className="mt-1 text-sm text-slate-500">Suivez l&apos;état de vos candidatures aux offres NEYAM Emploi.</p>
      </div>

      {drafts.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Brouillons ({drafts.length})</h2>
          <ApplicationList applications={drafts} />
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">En cours</h2>
        <ApplicationList applications={active} />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Historique</h2>
        <ApplicationList applications={decided} />
      </section>
    </div>
  );
}
