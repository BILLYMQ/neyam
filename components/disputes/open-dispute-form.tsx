"use client";

import { useActionState, useState } from "react";
import { openDisputeAction } from "@/lib/actions/disputes";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { DISPUTE_CATEGORIES, DISPUTE_PRIORITIES } from "@/lib/validations/finance";
import { DISPUTE_CATEGORY_LABELS, DISPUTE_PRIORITY_LABELS } from "@/lib/constants";
import type { ActionResult } from "@/types";

const initialState: ActionResult<string> | null = null;

export function OpenDisputeForm({
  missionId,
  againstProfileId,
}: {
  missionId: string;
  againstProfileId: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState(openDisputeAction, initialState);

  if (state?.success) {
    return <Alert variant="success">Le litige a bien été ouvert. Notre équipe va l&apos;examiner.</Alert>;
  }

  if (!open) {
    return (
      <Button variant="danger" size="sm" onClick={() => setOpen(true)}>
        Signaler un problème
      </Button>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="missionId" value={missionId} />
      <input type="hidden" name="againstProfileId" value={againstProfileId} />
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Field label="Catégorie" htmlFor="category" required>
        <Select name="category" id="category" defaultValue="other" required>
          {DISPUTE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {DISPUTE_CATEGORY_LABELS[category]}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Priorité" htmlFor="priority">
        <Select name="priority" id="priority" defaultValue="normal">
          {DISPUTE_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {DISPUTE_PRIORITY_LABELS[priority]}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Description" htmlFor="description" required hint="10 caractères minimum.">
        <Textarea name="description" id="description" rows={4} required minLength={10} />
      </Field>

      <div className="flex gap-3">
        <SubmitButton variant="danger" size="sm" pendingLabel="Envoi...">
          Ouvrir le litige
        </SubmitButton>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
