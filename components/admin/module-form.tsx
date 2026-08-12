"use client";

import { useActionState } from "react";
import { createModuleAction } from "@/lib/actions/training";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

export function ModuleForm({ courseId, nextPosition }: { courseId: string; nextPosition: number }) {
  const [state, formAction] = useActionState(createModuleAction, initialState);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="courseId" value={courseId} />
      <input type="hidden" name="position" value={nextPosition} />
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}
      {state?.success && <Alert variant="success">Module ajouté.</Alert>}

      <Field label="Titre" htmlFor="module-title" required>
        <Input name="title" id="module-title" required />
      </Field>

      <Field label="Description" htmlFor="module-description">
        <Input name="description" id="module-description" />
      </Field>

      <Field label="Contenu" htmlFor="module-content">
        <Textarea name="content" id="module-content" rows={3} />
      </Field>

      <Field label="Durée estimée (minutes)" htmlFor="module-minutes">
        <Input type="number" name="estimatedMinutes" id="module-minutes" min={0} />
      </Field>

      <label className="flex items-center gap-2.5 text-sm text-slate-700">
        <Checkbox name="isRequired" defaultChecked />
        Module obligatoire
      </label>

      <SubmitButton size="sm" pendingLabel="Ajout...">
        Ajouter le module
      </SubmitButton>
    </form>
  );
}
