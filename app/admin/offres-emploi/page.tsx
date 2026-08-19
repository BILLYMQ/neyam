import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { JobPostStatusBadge } from "@/components/ui/status-badge";
import { EMPLOYMENT_TYPE_LABELS } from "@/lib/constants";
import type { Company, JobPost } from "@/types";

export const metadata: Metadata = { title: "Offres d'emploi" };

interface JobPostRow extends JobPost {
  company: Pick<Company, "id" | "name">;
}

export default async function AdminJobPostsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from("job_posts")
    .select("*, company:companies(id, name)")
    .order("created_at", { ascending: false })
    .limit(100);

  const jobs = (data ?? []) as unknown as JobPostRow[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Offres d&apos;emploi</h1>
        <p className="mt-1 text-sm text-slate-500">Ensemble des offres publiées par les entreprises NEYAM.</p>
      </div>

      {jobs.length === 0 ? (
        <EmptyState title="Aucune offre créée pour le moment." />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {jobs.map((job) => (
              <Link
                key={job.id}
                href={`/admin/entreprises/${job.company?.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{job.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {job.company?.name} · {EMPLOYMENT_TYPE_LABELS[job.employment_type]}
                  </p>
                </div>
                <JobPostStatusBadge status={job.status} />
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
