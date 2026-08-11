"use client";

import { useActionState, useState } from "react";
import { recordPayoutAction } from "@/lib/actions/payouts";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { PAYMENT_METHODS } from "@/lib/validations/finance";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { formatXaf } from "@/lib/finance/commission";
import type { ActionResult } from "@/types";

const initialState: ActionResult<string> | null = null;

export function TriggerPayoutForm({
  workerId,
  availableAmount,
}: {
  workerId: string;
  availableAmount: number;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState(recordPayoutAction, initialState);

  if (state?.success) {
    return <Alert variant="success">Versement effectué avec succès.</Alert>;
  }

  if (!open) {
    return (
      <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
        Verser {formatXaf(availableAmount)}
      </Button>
    );
  }

  return (
    <form action={formAction} className="w-full max-w-sm space-y-4 rounded-lg border border-slate-200 p-4">
      <input type="hidden" name="workerId" value={workerId} />
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Field label="Moyen de versement" htmlFor={`method-${workerId}`} required>
        <Select name="method" id={`method-${workerId}`} defaultValue="orange_money" required>
          {PAYMENT_METHODS.map((method) => (
            <option key={method} value={method}>
              {PAYMENT_METHOD_LABELS[method]}
            </option>
          ))}
        </Select>
      </Field>

      <Field
        label="Destination (masquée)"
        htmlFor={`destination-${workerId}`}
        hint="Ex. 6XX XXX X23 — ne stockez jamais le numéro complet en clair ailleurs."
      >
        <Input type="text" name="destinationMasked" id={`destination-${workerId}`} />
      </Field>

      <Field label="Référence externe" htmlFor={`reference-${workerId}`}>
        <Input type="text" name="externalReference" id={`reference-${workerId}`} />
      </Field>

      <div className="flex gap-3">
        <SubmitButton size="sm" pendingLabel="Versement...">
          Confirmer le versement de {formatXaf(availableAmount)}
        </SubmitButton>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
