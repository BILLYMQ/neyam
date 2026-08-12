"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateProgressAction } from "@/lib/actions/training";
import { Checkbox } from "@/components/ui/checkbox";
import type { TrainingProgressStatus } from "@/types";

export function ModuleProgressToggle({
  enrollmentId,
  moduleId,
  status,
  disabled,
}: {
  enrollmentId: string;
  moduleId: string;
  status: TrainingProgressStatus;
  disabled?: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function toggle(checked: boolean) {
    setError(null);
    startTransition(async () => {
      const result = await updateProgressAction(
        enrollmentId,
        moduleId,
        checked ? "completed" : "in_progress",
      );
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex items-center gap-2">
      {error && <span className="text-xs text-red-600">{error}</span>}
      <Checkbox
        checked={status === "completed"}
        disabled={disabled || isPending}
        onChange={(e) => toggle(e.target.checked)}
      />
    </div>
  );
}
