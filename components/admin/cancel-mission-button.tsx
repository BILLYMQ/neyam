"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cancelMissionAction } from "@/lib/actions/missions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert } from "@/components/ui/alert";

export function CancelMissionButton({ missionId }: { missionId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleCancel() {
    setError(null);
    startTransition(async () => {
      const result = await cancelMissionAction(missionId, reason || undefined);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  if (!open) {
    return (
      <Button variant="danger" size="sm" onClick={() => setOpen(true)}>
        Annuler la mission
      </Button>
    );
  }

  return (
    <div className="space-y-3">
      {error && <Alert variant="error">{error}</Alert>}
      <Textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        rows={2}
        placeholder="Motif de l'annulation (optionnel)"
      />
      <div className="flex gap-3">
        <Button variant="danger" size="sm" onClick={handleCancel} disabled={isPending}>
          {isPending ? "..." : "Confirmer l'annulation"}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Retour
        </Button>
      </div>
    </div>
  );
}
