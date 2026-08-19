import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { JobApplicationStatusBadge } from "@/components/ui/status-badge";
import type { Company, JobApplication, JobPost, Profile } from "@/types";

export const metadata: Metadata = { title: "Candidatures" };

interface ApplicationRow extends JobApplication {
  job_post: Pick<JobPost, "title"> & { company: Pick<Company, "name"> };
  applicant: Pick<Profile, "first_name" | "last_name">;
}

export default async function AdminApplicationsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from("job_applications")
    .select("*, job_post:job_posts(title, company:companies(name)), applicant:profiles(first_name, last_name)")
    .neq("status", "draft")
    .order("submitted_at", { ascending: false })
    .limit(100);

  const applications = (data ?? []) as unknown as ApplicationRow[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Candidatures</h1>
        <p className="mt-1 text-sm text-slate-500">Vue d&apos;ensemble des candidatures NEYAM Emploi.</p>
      </div>

      {applications.length === 0 ? (
        <EmptyState title="Aucune candidature soumise pour le moment." />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {applications.map((app) => (
              <div key={app.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {app.applicant?.first_name} {app.applicant?.last_name}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {app.job_post?.title} · {app.job_post?.company?.name}
                  </p>
                </div>
                <JobApplicationStatusBadge status={app.status} />
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
