"use client";

import { useState, useTransition } from "react";
import { getSignedCandidateDocumentUrlAction, reportCandidateDocumentAction } from "@/lib/actions/candidate-documents";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { CANDIDATE_DOCUMENT_TYPE_LABELS } from "@/lib/constants";
import type { CandidateDocumentType } from "@/types";

const REASONS = ["fake_document", "identity_mismatch", "inappropriate_content", "other"] as const;
const REASON_LABELS: Record<(typeof REASONS)[number], string> = {
  fake_document: "Document suspect / falsifié",
  identity_mismatch: "Ne correspond pas au candidat",
  inappropriate_content: "Contenu inapproprié",
  other: "Autre",
};

export function CandidateDocumentViewRow({
  documentId,
  storagePath,
  documentType,
  label,
}: {
  documentId: string;
  storagePath: string;
  documentType: CandidateDocumentType;
  label: string;
}) {
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState<(typeof REASONS)[number]>("fake_document");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleView() {
    startTransition(async () => {
      const result = await getSignedCandidateDocumentUrlAction(storagePath);
      if (result.success) {
        window.open(result.data, "_blank", "noopener,noreferrer");
      }
    });
  }

  function handleReport() {
    startTransition(async () => {
      const result = await reportCandidateDocumentAction(documentId, reason);
      setMessage(result.success ? "Signalement envoyé." : result.error);
      setReporting(false);
    });
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-slate-100 p-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-900">{label}</p>
          <p className="text-xs text-slate-500">{CANDIDATE_DOCUMENT_TYPE_LABELS[documentType]}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleView} disabled={isPending}>
            Voir
          </Button>
          <button
            type="button"
            onClick={() => setReporting(true)}
            className="text-xs font-medium text-slate-400 hover:text-red-600"
          >
            Signaler
          </button>
        </div>
      </div>
      {reporting && (
        <div className="flex items-center gap-2">
          <Select value={reason} onChange={(e) => setReason(e.target.value as (typeof REASONS)[number])} className="w-auto">
            {REASONS.map((r) => (
              <option key={r} value={r}>
                {REASON_LABELS[r]}
              </option>
            ))}
          </Select>
          <Button size="sm" onClick={handleReport} disabled={isPending}>
            Envoyer
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setReporting(false)}>
            Annuler
          </Button>
        </div>
      )}
      {message && <Alert variant="info">{message}</Alert>}
    </div>
  );
}
