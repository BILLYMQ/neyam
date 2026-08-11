"use client";

import { useActionState } from "react";
import { createQuoteAction } from "@/lib/actions/quotes";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult } from "@/types";

const initialState: ActionResult<string> | null = null;

export function CreateQuoteForm({ requestId }: { requestId: string }) {
  const [state, formAction] = useActionState(createQuoteAction, initialState);

  if (state?.success) {
    return <Alert variant="success">Devis créé et envoyé au client.</Alert>;
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="requestId" value={requestId} />
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Field
        label="Montant (FCFA)"
        htmlFor="amount"
        required
        error={state && !state.success ? state.fieldErrors?.amount?.[0] : undefined}
      >
        <Input type="number" name="amount" id="amount" min={1} step={1} required />
      </Field>

      <Field label="Description" htmlFor="description">
        <Textarea name="description" id="description" rows={3} />
      </Field>

      <Field label="Valable jusqu'au" htmlFor="validUntil">
        <Input type="date" name="validUntil" id="validUntil" />
      </Field>

      <SubmitButton size="sm" pendingLabel="Envoi...">
        Envoyer le devis
      </SubmitButton>
    </form>
  );
}
