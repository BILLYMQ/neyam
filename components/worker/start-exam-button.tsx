"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { startAssessmentAttemptAction } from "@/lib/actions/training";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function StartExamButton({ assessmentId }: { assessmentId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleStart() {
    setError(null);
    startTransition(async () => {
      const result = await startAssessmentAttemptAction(assessmentId);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      {error && <Alert variant="error">{error}</Alert>}
      <Button onClick={handleStart} disabled={isPending}>
        {isPending ? "Démarrage..." : "Commencer l'examen"}
      </Button>
    </div>
  );
}
