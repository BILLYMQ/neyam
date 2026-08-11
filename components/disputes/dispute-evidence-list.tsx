"use client";

import { useState, useTransition } from "react";
import { getSignedEvidenceUrlAction } from "@/lib/actions/disputes";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import type { DisputeEvidence } from "@/types";

const EVIDENCE_TYPE_LABELS: Record<DisputeEvidence["evidence_type"], string> = {
  photo: "Photo",
  document: "Document",
  other: "Autre",
};

export function DisputeEvidenceList({ evidence }: { evidence: DisputeEvidence[] }) {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleView(item: DisputeEvidence) {
    setError(null);
    setPendingId(item.id);
    startTransition(async () => {
      const result = await getSignedEvidenceUrlAction(item.storage_path);
      if (result.success) {
        window.open(result.data, "_blank", "noopener,noreferrer");
      } else {
        setError(result.error);
      }
    });
  }

  if (evidence.length === 0) {
    return <p className="text-sm text-slate-500">Aucune preuve déposée pour le moment.</p>;
  }

  return (
    <div className="space-y-2">
      {error && <p className="text-xs text-red-600">{error}</p>}
      {evidence.map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2"
        >
          <div>
            <p className="text-sm font-medium text-slate-900">
              {EVIDENCE_TYPE_LABELS[item.evidence_type]}
            </p>
            <p className="text-xs text-slate-500">Ajoutée le {formatDate(item.created_at)}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleView(item)}
            disabled={isPending && pendingId === item.id}
          >
            {isPending && pendingId === item.id ? "..." : "Voir"}
          </Button>
        </div>
      ))}
    </div>
  );
}
