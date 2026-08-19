"use client";

import { useState, useTransition } from "react";
import {
  deleteCandidateDocumentAction,
  getSignedCandidateDocumentUrlAction,
  renameCandidateDocumentAction,
  setPrimaryCvAction,
} from "@/lib/actions/candidate-documents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CandidateDocumentTypeBadge } from "@/components/ui/status-badge";
import { formatDate } from "@/lib/utils";
import { formatFileSize } from "@/lib/jobs/format";
import type { CandidateDocument } from "@/types";

export function CandidateDocumentRow({ document }: { document: CandidateDocument }) {
  const [renaming, setRenaming] = useState(false);
  const [label, setLabel] = useState(document.label ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleView() {
    setError(null);
    startTransition(async () => {
      const result = await getSignedCandidateDocumentUrlAction(document.storage_path);
      if (result.success) {
        window.open(result.data, "_blank", "noopener,noreferrer");
      } else {
        setError(result.error);
      }
    });
  }

  function handleSaveLabel() {
    setError(null);
    startTransition(async () => {
      const result = await renameCandidateDocumentAction(document.id, label);
      if (result.success) {
        setRenaming(false);
      } else {
        setError(result.error);
      }
    });
  }

  function handleDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteCandidateDocumentAction(document.id);
      if (!result.success) setError(result.error);
    });
  }

  function handleSetPrimary() {
    setError(null);
    startTransition(async () => {
      const result = await setPrimaryCvAction(document.id);
      if (!result.success) setError(result.error);
    });
  }

  return (
    <div className="flex flex-col gap-3 border-b border-slate-100 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-slate-900">
            {document.label || document.file_name || "Document"}
          </p>
          {document.is_primary && <Badge tone="green">CV principal</Badge>}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <CandidateDocumentTypeBadge type={document.document_type} />
          <span>{formatDate(document.created_at)}</span>
          {document.file_size_bytes && <span>{formatFileSize(document.file_size_bytes)}</span>}
        </div>
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        {renaming && (
          <div className="mt-2 flex items-center gap-2">
            <Input value={label} onChange={(e) => setLabel(e.target.value)} className="max-w-xs" />
            <Button size="sm" onClick={handleSaveLabel} disabled={isPending}>
              {isPending ? "..." : "Enregistrer"}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setRenaming(false)}>
              Annuler
            </Button>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" onClick={handleView} disabled={isPending}>
          {isPending ? "..." : "Voir"}
        </Button>
        {!renaming && (
          <Button variant="ghost" size="sm" onClick={() => setRenaming(true)}>
            Renommer
          </Button>
        )}
        {document.document_type === "cv" && !document.is_primary && (
          <Button variant="outline" size="sm" onClick={handleSetPrimary} disabled={isPending}>
            Définir principal
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={handleDelete} disabled={isPending}>
          Supprimer
        </Button>
      </div>
    </div>
  );
}
