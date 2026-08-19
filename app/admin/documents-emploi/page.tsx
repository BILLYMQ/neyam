import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { CandidateDocumentReportStatusBadge, CandidateDocumentTypeBadge } from "@/components/ui/status-badge";
import { ResolveCandidateDocumentReportActions } from "@/components/admin/resolve-candidate-document-report-actions";
import type { CandidateDocument, CandidateDocumentReport } from "@/types";

export const metadata: Metadata = { title: "Documents signalés" };

interface ReportRow extends CandidateDocumentReport {
  document: Pick<CandidateDocument, "document_type" | "file_name" | "label"> | null;
}

export default async function AdminCandidateDocumentReportsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from("candidate_document_reports")
    .select("*, document:candidate_documents(document_type, file_name, label)")
    .order("created_at", { ascending: false });

  const reports = (data ?? []) as unknown as ReportRow[];
  const open = reports.filter((r) => ["open", "reviewing"].includes(r.status));
  const resolved = reports.filter((r) => !["open", "reviewing"].includes(r.status));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Documents signalés</h1>
        <p className="mt-1 text-sm text-slate-500">
          Documents candidats signalés comme suspects, faux ou interdits — aucune détection
          automatique, examen manuel uniquement.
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
                  <div className="flex items-center gap-2">
                    {report.document && <CandidateDocumentTypeBadge type={report.document.document_type} />}
                    <span className="text-sm text-slate-800">
                      {report.document?.label || report.document?.file_name || "Document"}
                    </span>
                  </div>
                  <CandidateDocumentReportStatusBadge status={report.status} />
                </div>
                <p className="text-xs text-slate-500">Motif : {report.reason}</p>
                {report.details && <p className="text-sm text-slate-700">{report.details}</p>}
                <ResolveCandidateDocumentReportActions reportId={report.id} />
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
                <p className="text-sm text-slate-700">
                  {report.document?.label || report.document?.file_name || "Document"}
                </p>
                <CandidateDocumentReportStatusBadge status={report.status} />
              </CardContent>
            </Card>
          ))
        )}
      </section>
    </div>
  );
}
