import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { DocumentStatusBadge } from "@/components/ui/status-badge";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ViewDocumentButton } from "@/components/admin/view-document-button";
import { DocumentReviewForm } from "@/components/admin/document-review-form";
import { DOCUMENT_STATUS_LABELS, DOCUMENT_TYPE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Profile, Worker, WorkerDocument, WorkerDocumentStatus } from "@/types";

export const metadata: Metadata = { title: "Documents" };

interface DocumentWithWorker extends WorkerDocument {
  worker: Worker & { profile: Profile };
}

export default async function AdminDocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string }>;
}) {
  await requireAdmin();
  const { statut = "pending" } = await searchParams;

  const supabase = await createClient();
  let query = supabase
    .from("worker_documents")
    .select("*, worker:workers(*, profile:profiles!workers_profile_id_fkey(*))")
    .order("uploaded_at", { ascending: false });

  if (statut !== "all") {
    query = query.eq("status", statut as WorkerDocumentStatus);
  }

  const { data } = await query;
  const documents = (data ?? []) as unknown as DocumentWithWorker[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Documents</h1>
        <p className="mt-1 text-sm text-slate-500">
          Vérifiez les documents envoyés par les travailleurs.
        </p>
      </div>

      <Card>
        <CardContent>
          <form method="GET" className="flex flex-wrap items-end gap-4">
            <div className="w-48">
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Statut</label>
              <Select name="statut" defaultValue={statut}>
                <option value="all">Tous</option>
                {Object.entries(DOCUMENT_STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
            <Button type="submit" variant="outline">
              Filtrer
            </Button>
          </form>
        </CardContent>
      </Card>

      {documents.length === 0 ? (
        <EmptyState title="Aucun document ne correspond à ces filtres." />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {documents.map((document) => (
              <div
                key={document.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {document.worker?.profile?.first_name} {document.worker?.profile?.last_name}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {DOCUMENT_TYPE_LABELS[document.document_type]} · envoyé le{" "}
                    {formatDate(document.uploaded_at)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <DocumentStatusBadge status={document.status} />
                  <ViewDocumentButton documentId={document.id} />
                  {document.status === "pending" && (
                    <DocumentReviewForm documentId={document.id} />
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
