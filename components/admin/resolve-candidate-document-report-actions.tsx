"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { resolveCandidateDocumentReportAction } from "@/lib/actions/candidate-documents";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function ResolveCandidateDocumentReportActions({ reportId }: { reportId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function resolve(status: "resolved" | "dismissed") {
    setError(null);
    startTransition(async () => {
      const result = await resolveCandidateDocumentReportAction(reportId, status);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      {error && <Alert variant="error">{error}</Alert>}
      <div className="flex gap-2">
        <Button size="sm" disabled={isPending} onClick={() => resolve("resolved")}>
          {isPending ? "..." : "Marquer résolu"}
        </Button>
        <Button size="sm" variant="ghost" disabled={isPending} onClick={() => resolve("dismissed")}>
          Rejeter
        </Button>
      </div>
    </div>
  );
}
