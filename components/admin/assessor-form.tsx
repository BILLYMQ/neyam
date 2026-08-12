"use client";

import { useActionState } from "react";
import { setAssessorAction } from "@/lib/actions/training";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

export function AssessorForm({ courseId }: { courseId: string }) {
  const [state, formAction] = useActionState(setAssessorAction, initialState);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="courseId" value={courseId} />
      <input type="hidden" name="isActive" value="on" />
      <Field label="E-mail de l'évaluateur" htmlFor="assessor-email">
        <Input type="email" name="email" id="assessor-email" required />
      </Field>
      <SubmitButton size="sm" pendingLabel="Ajout...">
        Désigner
      </SubmitButton>
      {state && !state.success && (
        <div className="w-full">
          <Alert variant="error">{state.error}</Alert>
        </div>
      )}
      {state?.success && (
        <div className="w-full">
          <Alert variant="success">Évaluateur désigné.</Alert>
        </div>
      )}
    </form>
  );
}
