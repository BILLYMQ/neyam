"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateStaffingRequestStatusAction } from "@/lib/actions/staffing";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { STAFFING_REQUEST_STATUS_LABELS } from "@/lib/constants";
import type { StaffingRequestStatus } from "@/types";

const ADMIN_TRANSITIONS: Record<StaffingRequestStatus, StaffingRequestStatus[]> = {
  draft: [],
  submitted: ["reviewing", "cancelled"],
  reviewing: ["sourcing", "cancelled"],
  sourcing: ["shortlist_ready", "cancelled"],
  shortlist_ready: ["staffed", "cancelled"],
  approved: ["staffed"],
  staffed: ["completed"],
  completed: [],
  cancelled: [],
};

export function StaffingRequestStatusActions({
  staffingRequestId,
  status,
}: {
  staffingRequestId: string;
  status: StaffingRequestStatus;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function transition(next: StaffingRequestStatus) {
    setError(null);
    startTransition(async () => {
      const result = await updateStaffingRequestStatusAction(staffingRequestId, next);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  const options = ADMIN_TRANSITIONS[status];
  if (options.length === 0) return null;

  return (
    <div className="space-y-2">
      {error && <Alert variant="error">{error}</Alert>}
      <div className="flex flex-wrap gap-2">
        {options.map((next) => (
          <Button
            key={next}
            size="sm"
            variant={next === "cancelled" ? "ghost" : "outline"}
            disabled={isPending}
            onClick={() => transition(next)}
          >
            {isPending ? "..." : STAFFING_REQUEST_STATUS_LABELS[next]}
          </Button>
        ))}
      </div>
    </div>
  );
}
