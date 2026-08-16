"use client";

import { useActionState, useEffect, useState } from "react";
import { respondToMissionAction } from "@/lib/actions/missions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { useToast } from "@/components/ui/toast";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

export function MissionResponseForm({ missionId }: { missionId: string }) {
  const [decision, setDecision] = useState<"accept" | "decline" | null>(null);
  const { showToast } = useToast();
  const [state, formAction] = useActionState(
    async (_prev: ActionResult | null, formData: FormData) =>
      respondToMissionAction(
        missionId,
        formData.get("decision") === "accept",
        (formData.get("reason") as string) || undefined,
      ),
    initialState,
  );

  useEffect(() => {
    if (state?.success) {
      showToast(decision === "accept" ? "Mission acceptée." : "Mission refusée.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (state?.success) {
    return <Alert variant="success">Votre réponse a bien été enregistrée.</Alert>;
  }

  if (!decision) {
    return (
      <div className="flex flex-wrap gap-3">
        <Button variant="primary" onClick={() => setDecision("accept")}>
          Accepter la mission
        </Button>
        <Button variant="danger" onClick={() => setDecision("decline")}>
          Refuser
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="decision" value={decision} />
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      {decision === "decline" && (
        <Textarea name="reason" rows={3} placeholder="Motif du refus (optionnel)" />
      )}

      <div className="flex gap-3">
        <SubmitButton
          variant={decision === "decline" ? "danger" : "primary"}
          pendingLabel="Envoi..."
        >
          {decision === "accept" ? "Confirmer l'acceptation" : "Confirmer le refus"}
        </SubmitButton>
        <Button type="button" variant="ghost" onClick={() => setDecision(null)}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
