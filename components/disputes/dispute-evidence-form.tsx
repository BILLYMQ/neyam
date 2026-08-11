"use client";

import { useActionState } from "react";
import { addDisputeEvidenceAction } from "@/lib/actions/disputes";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

export function DisputeEvidenceForm({ disputeId }: { disputeId: string }) {
  const [state, formAction] = useActionState(addDisputeEvidenceAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="disputeId" value={disputeId} />
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}
      {state?.success && <Alert variant="success">Preuve ajoutée avec succès.</Alert>}

      <Field label="Type de preuve" htmlFor="evidenceType">
        <Select name="evidenceType" id="evidenceType" defaultValue="photo">
          <option value="photo">Photo</option>
          <option value="document">Document</option>
          <option value="other">Autre</option>
        </Select>
      </Field>

      <Field label="Fichier" htmlFor="file" hint="JPG, PNG, WEBP ou PDF — 10 Mo maximum.">
        <Input type="file" name="file" id="file" accept=".jpg,.jpeg,.png,.webp,.pdf" required />
      </Field>

      <SubmitButton variant="outline" size="sm" pendingLabel="Envoi...">
        Ajouter cette preuve
      </SubmitButton>
    </form>
  );
}
