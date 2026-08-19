"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateApplicationStatusAction } from "@/lib/actions/jobs";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { JOB_APPLICATION_STATUS_LABELS } from "@/lib/constants";
import type { JobApplicationStatus } from "@/types";

const MANUAL_TRANSITIONS: Record<JobApplicationStatus, JobApplicationStatus[]> = {
  submitted: ["under_review", "shortlisted", "rejected"],
  under_review: ["shortlisted", "rejected"],
  shortlisted: ["interview", "finalist", "rejected"],
  interview: ["finalist", "rejected"],
  finalist: ["rejected"],
  draft: [],
  offered: [],
  hired: [],
  rejected: [],
  withdrawn: [],
};

export function ApplicationStatusActions({
  applicationId,
  status,
}: {
  applicationId: string;
  status: JobApplicationStatus;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function transition(next: JobApplicationStatus) {
    setError(null);
    startTransition(async () => {
      const result = await updateApplicationStatusAction(applicationId, next);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  const options = MANUAL_TRANSITIONS[status];
  if (options.length === 0) return null;

  return (
    <div className="space-y-2">
      {error && <Alert variant="error">{error}</Alert>}
      <div className="flex flex-wrap gap-2">
        {options.map((next) => (
          <Button
            key={next}
            size="sm"
            variant={next === "rejected" ? "ghost" : "outline"}
            disabled={isPending}
            onClick={() => transition(next)}
          >
            {isPending ? "..." : JOB_APPLICATION_STATUS_LABELS[next]}
          </Button>
        ))}
      </div>
    </div>
  );
}
