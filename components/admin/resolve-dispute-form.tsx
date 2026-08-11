"use client";

import { useActionState } from "react";
import { resolveDisputeAction } from "@/lib/actions/disputes";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

export function ResolveDisputeForm({ disputeId }: { disputeId: string }) {
  const [state, formAction] = useActionState(resolveDisputeAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="disputeId" value={disputeId} />
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}
      {state?.success && <Alert variant="success">Litige mis à jour.</Alert>}

      <Field label="Nouveau statut" htmlFor="status" required>
        <Select name="status" id="status" defaultValue="reviewing" required>
          <option value="reviewing">En cours d&apos;examen</option>
          <option value="resolved">Résolu</option>
          <option value="rejected">Rejeté</option>
          <option value="cancelled">Annulé</option>
        </Select>
      </Field>

      <Field
        label="Décision sur le revenu bloqué"
        htmlFor="releaseEarning"
        hint="Sans effet si aucun revenu n'est associé à cette mission."
      >
        <Select name="releaseEarning" id="releaseEarning" defaultValue="unchanged">
          <option value="unchanged">Ne pas modifier</option>
          <option value="release">Débloquer le revenu du professionnel</option>
          <option value="hold">Maintenir le blocage</option>
        </Select>
      </Field>

      <Field label="Résolution" htmlFor="resolution" hint="Visible par les deux parties.">
        <Textarea name="resolution" id="resolution" rows={4} />
      </Field>

      <SubmitButton size="sm" pendingLabel="Mise à jour...">
        Mettre à jour le litige
      </SubmitButton>
    </form>
  );
}
