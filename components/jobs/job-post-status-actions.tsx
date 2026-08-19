"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateJobPostStatusAction } from "@/lib/actions/jobs";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { JOB_POST_STATUS_LABELS } from "@/lib/constants";
import type { JobPostStatus } from "@/types";

const TRANSITIONS: Record<JobPostStatus, JobPostStatus[]> = {
  draft: ["pending_review", "published", "archived"],
  pending_review: ["published", "draft", "archived"],
  published: ["paused", "closed", "filled", "archived"],
  paused: ["published", "closed", "archived"],
  closed: ["archived"],
  filled: ["archived"],
  rejected: ["draft", "archived"],
  archived: [],
};

export function JobPostStatusActions({
  jobPostId,
  status,
}: {
  jobPostId: string;
  status: JobPostStatus;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function transition(next: JobPostStatus) {
    setError(null);
    startTransition(async () => {
      const result = await updateJobPostStatusAction(jobPostId, next);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  const options = TRANSITIONS[status];
  if (options.length === 0) return null;

  return (
    <div className="space-y-2">
      {error && <Alert variant="error">{error}</Alert>}
      <div className="flex flex-wrap gap-2">
        {options.map((next) => (
          <Button
            key={next}
            size="sm"
            variant={next === "archived" ? "ghost" : "outline"}
            disabled={isPending}
            onClick={() => transition(next)}
          >
            {isPending ? "..." : JOB_POST_STATUS_LABELS[next]}
          </Button>
        ))}
      </div>
    </div>
  );
}
