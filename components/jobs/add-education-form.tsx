"use client";

import { useActionState, useEffect, useRef } from "react";
import { addWorkerEducationAction } from "@/lib/actions/jobs";
import { useToast } from "@/components/ui/toast";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

export function AddEducationForm() {
  const [state, formAction] = useActionState(addWorkerEducationAction, initialState);
  const { showToast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      showToast("Diplôme ajouté à votre CV.", "success");
      formRef.current?.reset();
    }
  }, [state, showToast]);

  const fieldError = (name: string) =>
    state?.success === false ? state.fieldErrors?.[name]?.[0] : undefined;

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      {state && !state.success && !state.fieldErrors && <Alert variant="error">{state.error}</Alert>}

      <Field label="Établissement" htmlFor="institution" error={fieldError("institution")} required>
        <Input id="institution" name="institution" required />
      </Field>
      <Field label="Diplôme" htmlFor="qualification" error={fieldError("qualification")} required>
        <Input id="qualification" name="qualification" required />
      </Field>
      <Field label="Domaine d'étude" htmlFor="fieldOfStudy" error={fieldError("fieldOfStudy")} hint="Optionnel">
        <Input id="fieldOfStudy" name="fieldOfStudy" />
      </Field>
      <Field label="Ville" htmlFor="city" error={fieldError("city")} hint="Optionnel">
        <Input id="city" name="city" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Année de début" htmlFor="startYear" error={fieldError("startYear")} hint="Optionnel">
          <Input id="startYear" name="startYear" type="number" min={1950} max={2100} />
        </Field>
        <Field label="Année de fin" htmlFor="endYear" error={fieldError("endYear")} hint="Optionnel">
          <Input id="endYear" name="endYear" type="number" min={1950} max={2100} />
        </Field>
      </div>
      <Field label="Description" htmlFor="description" error={fieldError("description")} hint="Optionnel">
        <Textarea id="description" name="description" rows={3} />
      </Field>

      <SubmitButton size="sm" pendingLabel="Ajout...">
        Ajouter ce diplôme
      </SubmitButton>
    </form>
  );
}
