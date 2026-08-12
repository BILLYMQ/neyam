"use client";

import { useActionState, useState } from "react";
import { recordPracticalAssessmentAction } from "@/lib/actions/training";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

export function PracticalAssessmentForm({ enrollmentId }: { enrollmentId: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState(recordPracticalAssessmentAction, initialState);

  if (state?.success) {
    return <Alert variant="success">Évaluation pratique enregistrée.</Alert>;
  }

  if (!open) {
    return (
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Évaluer la pratique
      </Button>
    );
  }

  return (
    <form action={formAction} className="w-full max-w-sm space-y-3 rounded-lg border border-slate-200 p-3">
      <input type="hidden" name="enrollmentId" value={enrollmentId} />
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Field label="Résultat" htmlFor={`practical-status-${enrollmentId}`} required>
        <Select name="status" id={`practical-status-${enrollmentId}`} defaultValue="passed" required>
          <option value="passed">Réussie</option>
          <option value="failed">Échouée</option>
          <option value="pending">En attente</option>
        </Select>
      </Field>

      <Field label="Score (%)" htmlFor={`practical-score-${enrollmentId}`}>
        <Input type="number" name="score" id={`practical-score-${enrollmentId}`} min={0} max={100} />
      </Field>

      <Field label="Notes" htmlFor={`practical-notes-${enrollmentId}`}>
        <Textarea name="notes" id={`practical-notes-${enrollmentId}`} rows={2} />
      </Field>

      <div className="flex gap-2">
        <SubmitButton size="sm" pendingLabel="Envoi...">
          Enregistrer
        </SubmitButton>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
