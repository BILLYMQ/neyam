"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { assignWorkerToRequestAction } from "@/lib/actions/missions";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function AssignWorkerButton({
  requestId,
  workerId,
  label = "Affecter",
}: {
  requestId: string;
  workerId: string;
  label?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function handleAssign() {
    setError(null);
    startTransition(async () => {
      const result = await assignWorkerToRequestAction(requestId, workerId);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div>
      <Button variant="primary" size="sm" onClick={handleAssign} disabled={isPending}>
        {isPending ? "..." : label}
      </Button>
      {error && <Alert variant="error" className="mt-2">{error}</Alert>}
    </div>
  );
}
