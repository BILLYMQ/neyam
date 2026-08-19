"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { respondToInterviewAction } from "@/lib/actions/jobs";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function RespondToInterviewButtons({ interviewId }: { interviewId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function respond(response: "confirm" | "decline" | "reschedule_request") {
    setError(null);
    startTransition(async () => {
      const result = await respondToInterviewAction(interviewId, response);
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
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => respond("confirm")} disabled={isPending}>
          {isPending ? "..." : "Confirmer"}
        </Button>
        <Button variant="outline" size="sm" onClick={() => respond("reschedule_request")} disabled={isPending}>
          Demander un report
        </Button>
        <Button variant="ghost" size="sm" onClick={() => respond("decline")} disabled={isPending}>
          Refuser
        </Button>
      </div>
    </div>
  );
}
