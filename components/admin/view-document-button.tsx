"use client";

import { useState, useTransition } from "react";
import { getSignedDocumentUrlAction } from "@/lib/actions/documents";
import { Button } from "@/components/ui/button";

export function ViewDocumentButton({ documentId }: { documentId: string }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const result = await getSignedDocumentUrlAction(documentId);
      if (result.success) {
        window.open(result.data, "_blank", "noopener,noreferrer");
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div>
      <Button variant="outline" size="sm" onClick={handleClick} disabled={isPending}>
        {isPending ? "..." : "Voir le document"}
      </Button>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
