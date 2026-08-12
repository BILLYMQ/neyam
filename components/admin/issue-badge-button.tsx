"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { issueBadgeAction } from "@/lib/actions/badges";
import { Button } from "@/components/ui/button";

export function IssueBadgeButton({ workerId }: { workerId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleIssue() {
    setError(null);
    startTransition(async () => {
      const result = await issueBadgeAction(workerId);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      {error && <p className="text-xs text-red-600">{error}</p>}
      <Button size="sm" onClick={handleIssue} disabled={isPending}>
        {isPending ? "..." : "Émettre le badge"}
      </Button>
    </div>
  );
}
