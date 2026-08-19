"use client";

import { useActionState, useEffect, useRef } from "react";
import { addWorkerExperienceAction } from "@/lib/actions/jobs";
import { useToast } from "@/components/ui/toast";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

export function AddExperienceForm() {
  const [state, formAction] = useActionState(addWorkerExperienceAction, initialState);
  const { showToast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      showToast("Expérience ajoutée à votre CV.", "success");
      formRef.current?.reset();
    }
  }, [state, showToast]);

  const fieldError = (name: string) =>
    state?.success === false ? state.fieldErrors?.[name]?.[0] : undefined;

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      {state && !state.success && !state.fieldErrors && <Alert variant="error">{state.error}</Alert>}

      <Field label="Titre du poste" htmlFor="jobTitle" error={fieldError("jobTitle")} required>
        <Input id="jobTitle" name="jobTitle" required />
      </Field>
      <Field label="Entreprise" htmlFor="companyName" error={fieldError("companyName")} required>
        <Input id="companyName" name="companyName" required />
      </Field>
      <Field label="Ville" htmlFor="city" error={fieldError("city")} hint="Optionnel">
        <Input id="city" name="city" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date de début" htmlFor="startDate" error={fieldError("startDate")} required>
          <Input id="startDate" name="startDate" type="date" required />
        </Field>
        <Field label="Date de fin" htmlFor="endDate" error={fieldError("endDate")} hint="Laisser vide si actuel">
          <Input id="endDate" name="endDate" type="date" />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <Checkbox name="currentlyWorking" />
        J&apos;occupe actuellement ce poste
      </label>
      <Field label="Description" htmlFor="description" error={fieldError("description")} hint="Optionnel">
        <Textarea id="description" name="description" rows={3} />
      </Field>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <Checkbox name="referenceAvailable" />
        Une référence est disponible sur demande
      </label>

      <SubmitButton size="sm" pendingLabel="Ajout...">
        Ajouter cette expérience
      </SubmitButton>
    </form>
  );
}
