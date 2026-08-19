"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { withdrawJobApplicationAction } from "@/lib/actions/jobs";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function WithdrawApplicationButton({ applicationId }: { applicationId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleWithdraw() {
    setError(null);
    startTransition(async () => {
      const result = await withdrawJobApplicationAction(applicationId);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  if (!confirming) {
    return (
      <Button variant="ghost" size="sm" onClick={() => setConfirming(true)}>
        Retirer ma candidature
      </Button>
    );
  }

  return (
    <div className="space-y-2">
      {error && <Alert variant="error">{error}</Alert>}
      <p className="text-sm text-slate-600">Confirmez-vous le retrait de cette candidature ?</p>
      <div className="flex gap-2">
        <Button variant="danger" size="sm" onClick={handleWithdraw} disabled={isPending}>
          {isPending ? "..." : "Confirmer le retrait"}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
          Annuler
        </Button>
      </div>
    </div>
  );
}
