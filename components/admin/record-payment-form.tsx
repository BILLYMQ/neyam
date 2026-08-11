"use client";

import { useActionState } from "react";
import { recordPaymentAction } from "@/lib/actions/payments";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { PAYMENT_METHODS } from "@/lib/validations/finance";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import type { ActionResult } from "@/types";

const initialState: ActionResult<string> | null = null;

/**
 * Enregistrement ADMINISTRATIF d'un paiement déjà reçu hors plateforme
 * (espèces, dépôt Orange Money / MTN MoMo constaté manuellement, virement).
 * Aucune intégration opérateur réelle n'existe encore en Phase 3 — voir
 * lib/payments/providers.ts.
 */
export function RecordPaymentForm({
  missionId,
  suggestedAmount,
}: {
  missionId: string;
  suggestedAmount?: number | null;
}) {
  const [state, formAction] = useActionState(recordPaymentAction, initialState);

  if (state?.success) {
    return <Alert variant="success">Paiement enregistré avec succès.</Alert>;
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="missionId" value={missionId} />
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Field
        label="Montant final (FCFA)"
        htmlFor="amount"
        required
        error={state && !state.success ? state.fieldErrors?.amount?.[0] : undefined}
      >
        <Input
          type="number"
          name="amount"
          id="amount"
          min={1}
          step={1}
          defaultValue={suggestedAmount ?? undefined}
          required
        />
      </Field>

      <Field label="Moyen de paiement" htmlFor="method" required>
        <Select name="method" id="method" defaultValue="cash" required>
          {PAYMENT_METHODS.map((method) => (
            <option key={method} value={method}>
              {PAYMENT_METHOD_LABELS[method]}
            </option>
          ))}
        </Select>
      </Field>

      <Field
        label="Référence externe"
        htmlFor="externalReference"
        hint="Numéro de transaction Orange Money / MTN MoMo, référence de virement, etc. (optionnel)"
      >
        <Input type="text" name="externalReference" id="externalReference" />
      </Field>

      <Field label="Commentaire" htmlFor="comment">
        <Textarea name="comment" id="comment" rows={2} />
      </Field>

      <SubmitButton size="sm" pendingLabel="Enregistrement...">
        Enregistrer le paiement
      </SubmitButton>
    </form>
  );
}
