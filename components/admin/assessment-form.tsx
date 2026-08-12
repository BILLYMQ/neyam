"use client";

import { useActionState } from "react";
import { createAssessmentAction } from "@/lib/actions/training";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult } from "@/types";

const initialState: ActionResult<string> | null = null;

export function AssessmentForm({ courseId }: { courseId: string }) {
  const [state, formAction] = useActionState(createAssessmentAction, initialState);

  if (state?.success) {
    return <Alert variant="success">Examen créé. Ajoutez maintenant vos questions.</Alert>;
  }

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="courseId" value={courseId} />
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Field label="Titre de l'examen" htmlFor="assessment-title" required>
        <Input name="title" id="assessment-title" required />
      </Field>

      <Field label="Description" htmlFor="assessment-description">
        <Textarea name="description" id="assessment-description" rows={2} />
      </Field>

      <Field label="Score minimum (%)" htmlFor="assessment-passing-score" required>
        <Input type="number" name="passingScore" id="assessment-passing-score" min={0} max={100} required />
      </Field>

      <Field label="Tentatives maximum" htmlFor="assessment-max-attempts">
        <Input type="number" name="maxAttempts" id="assessment-max-attempts" min={1} defaultValue={3} />
      </Field>

      <SubmitButton size="sm" pendingLabel="Création...">
        Créer l&apos;examen
      </SubmitButton>
    </form>
  );
}
