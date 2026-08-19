"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateStaffingRequestStatusAction } from "@/lib/actions/staffing";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function CancelStaffingRequestButton({ staffingRequestId }: { staffingRequestId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleCancel() {
    setError(null);
    startTransition(async () => {
      const result = await updateStaffingRequestStatusAction(staffingRequestId, "cancelled");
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
        Annuler la demande
      </Button>
    );
  }

  return (
    <div className="space-y-2">
      {error && <Alert variant="error">{error}</Alert>}
      <div className="flex gap-2">
        <Button variant="danger" size="sm" onClick={handleCancel} disabled={isPending}>
          {isPending ? "..." : "Confirmer l'annulation"}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
          Retour
        </Button>
      </div>
    </div>
  );
}
