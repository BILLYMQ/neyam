import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { JobReportStatusBadge } from "@/components/ui/status-badge";
import { ResolveJobReportActions } from "@/components/admin/resolve-job-report-actions";
import { JOB_REPORT_REASON_LABELS } from "@/lib/constants";
import type { JobPost, JobReport } from "@/types";

export const metadata: Metadata = { title: "Signalements emploi" };

interface ReportRow extends JobReport {
  job_post: Pick<JobPost, "title">;
}

export default async function AdminJobReportsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from("job_reports")
    .select("*, job_post:job_posts(title)")
    .order("created_at", { ascending: false });

  const reports = (data ?? []) as unknown as ReportRow[];
  const open = reports.filter((r) => ["open", "reviewing"].includes(r.status));
  const resolved = reports.filter((r) => !["open", "reviewing"].includes(r.status));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Signalements emploi</h1>
        <p className="mt-1 text-sm text-slate-500">
          Offres signalées par les candidats pour fraude, discrimination ou contenu abusif.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">À traiter ({open.length})</h2>
        {open.length === 0 ? (
          <EmptyState title="Aucun signalement en attente." />
        ) : (
          open.map((report) => (
            <Card key={report.id}>
              <CardContent className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{report.job_post?.title}</p>
                    <p className="text-xs text-slate-500">{JOB_REPORT_REASON_LABELS[report.reason]}</p>
                  </div>
                  <JobReportStatusBadge status={report.status} />
                </div>
                {report.details && <p className="text-sm text-slate-700">{report.details}</p>}
                <ResolveJobReportActions reportId={report.id} />
              </CardContent>
            </Card>
          ))
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Traités</h2>
        {resolved.length === 0 ? (
          <EmptyState title="Aucun signalement traité." />
        ) : (
          resolved.map((report) => (
            <Card key={report.id}>
              <CardContent className="flex items-center justify-between">
                <p className="text-sm text-slate-700">{report.job_post?.title}</p>
                <JobReportStatusBadge status={report.status} />
              </CardContent>
            </Card>
          ))
        )}
      </section>
    </div>
  );
}
