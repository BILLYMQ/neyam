"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setEarningHoldAction } from "@/lib/actions/payouts";
import { Button } from "@/components/ui/button";
import type { EarningStatus } from "@/types";

export function HoldEarningButton({
  missionId,
  status,
}: {
  missionId: string;
  status: EarningStatus;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  if (status === "paid" || status === "cancelled") {
    return null;
  }

  function toggle() {
    setError(null);
    startTransition(async () => {
      const result = await setEarningHoldAction(
        missionId,
        status !== "held",
        status !== "held" ? "Blocage manuel par l'administration" : undefined,
      );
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
      <Button
        variant={status === "held" ? "outline" : "danger"}
        size="sm"
        onClick={toggle}
        disabled={isPending}
      >
        {isPending ? "..." : status === "held" ? "Débloquer" : "Bloquer"}
      </Button>
    </div>
  );
}
