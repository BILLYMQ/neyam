"use client";

import { useState, useTransition } from "react";
import { deleteDocumentAction, getSignedDocumentUrlAction } from "@/lib/actions/documents";
import { Button } from "@/components/ui/button";
import { DocumentStatusBadge } from "@/components/ui/status-badge";
import { DOCUMENT_TYPE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { WorkerDocument } from "@/types";

export function DocumentRow({ document }: { document: WorkerDocument }) {
  const [isViewPending, startViewTransition] = useTransition();
  const [isDeletePending, startDeleteTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleView() {
    setError(null);
    startViewTransition(async () => {
      const result = await getSignedDocumentUrlAction(document.id);
      if (result.success) {
        window.open(result.data, "_blank", "noopener,noreferrer");
      } else {
        setError(result.error);
      }
    });
  }

  function handleDelete() {
    setError(null);
    startDeleteTransition(async () => {
      const result = await deleteDocumentAction(document.id);
      if (!result.success) {
        setError(result.error);
      }
    });
  }

  return (
    <div className="flex flex-col gap-3 border-b border-slate-100 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-semibold text-slate-900">
          {DOCUMENT_TYPE_LABELS[document.document_type]}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Envoyé le {formatDate(document.uploaded_at)}
        </p>
        {document.status === "rejected" && document.rejection_reason && (
          <p className="mt-1 text-xs text-red-600">Motif : {document.rejection_reason}</p>
        )}
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </div>
      <div className="flex items-center gap-3">
        <DocumentStatusBadge status={document.status} />
        <Button variant="outline" size="sm" onClick={handleView} disabled={isViewPending}>
          {isViewPending ? "..." : "Voir"}
        </Button>
        {document.status === "pending" && (
          <Button variant="ghost" size="sm" onClick={handleDelete} disabled={isDeletePending}>
            {isDeletePending ? "..." : "Retirer"}
          </Button>
        )}
      </div>
    </div>
  );
}
