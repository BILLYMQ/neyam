"use client";

import { useActionState, useState } from "react";
import { reviewDocumentAction } from "@/lib/actions/admin";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

export function DocumentReviewForm({ documentId }: { documentId: string }) {
  const [state, formAction] = useActionState(reviewDocumentAction, initialState);
  const [rejecting, setRejecting] = useState(false);

  if (state?.success) {
    return <p className="text-xs font-medium text-emerald-600">Décision enregistrée.</p>;
  }

  if (rejecting) {
    return (
      <div className="space-y-2">
        {state && !state.success && <Alert variant="error">{state.error}</Alert>}
        <form action={formAction} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="documentId" value={documentId} />
          <input type="hidden" name="decision" value="reject" />
          <Input
            name="rejectionReason"
            placeholder="Motif du refus"
            className="w-48"
            required
          />
          <SubmitButton variant="danger" size="sm" pendingLabel="...">
            Confirmer
          </SubmitButton>
          <Button type="button" variant="ghost" size="sm" onClick={() => setRejecting(false)}>
            Annuler
          </Button>
        </form>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex items-center gap-2">
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}
      <input type="hidden" name="documentId" value={documentId} />
      <input type="hidden" name="decision" value="verify" />
      <SubmitButton variant="primary" size="sm" pendingLabel="...">
        Vérifier
      </SubmitButton>
      <Button type="button" variant="danger" size="sm" onClick={() => setRejecting(true)}>
        Refuser
      </Button>
    </form>
  );
}
