"use client";

import { useActionState, useState } from "react";
import { reviewCandidateAction } from "@/lib/actions/admin";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

type Decision = "approve" | "reject" | "request_changes";

export function CandidateReviewForm({ workerId }: { workerId: string }) {
  const [state, formAction] = useActionState(reviewCandidateAction, initialState);
  const [decision, setDecision] = useState<Decision | null>(null);

  if (state?.success) {
    return <Alert variant="success">Décision enregistrée avec succès.</Alert>;
  }

  if (!decision) {
    return (
      <div className="flex flex-wrap gap-3">
        <Button variant="primary" onClick={() => setDecision("approve")}>
          Valider
        </Button>
        <Button variant="danger" onClick={() => setDecision("reject")}>
          Refuser
        </Button>
        <Button variant="outline" onClick={() => setDecision("request_changes")}>
          Demander des corrections
        </Button>
      </div>
    );
  }

  const labels: Record<Decision, string> = {
    approve: "Confirmer la validation",
    reject: "Confirmer le refus",
    request_changes: "Confirmer la demande de corrections",
  };

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="workerId" value={workerId} />
      <input type="hidden" name="decision" value={decision} />

      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Textarea
        name="reason"
        rows={3}
        placeholder={
          decision === "approve"
            ? "Commentaire interne (optionnel)"
            : "Expliquez la raison de cette décision"
        }
      />

      <div className="flex gap-3">
        <SubmitButton
          variant={decision === "reject" ? "danger" : "primary"}
          pendingLabel="Envoi..."
        >
          {labels[decision]}
        </SubmitButton>
        <Button type="button" variant="ghost" onClick={() => setDecision(null)}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
