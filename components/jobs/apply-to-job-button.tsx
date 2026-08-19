"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { startJobApplicationAction } from "@/lib/actions/jobs";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function ApplyToJobButton({ jobPostId }: { jobPostId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleApply() {
    setError(null);
    startTransition(async () => {
      const result = await startJobApplicationAction(jobPostId);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.push(`/worker/candidatures/${result.data}`);
    });
  }

  return (
    <div className="space-y-3">
      {error && <Alert variant="error">{error}</Alert>}
      <Button size="sm" onClick={handleApply} disabled={isPending} className="w-full">
        {isPending ? "Préparation..." : "Postuler à cette offre"}
      </Button>
    </div>
  );
}
