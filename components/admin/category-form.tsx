"use client";

import { useActionState, useEffect, useRef } from "react";
import { createCategoryAction } from "@/lib/actions/admin";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

export function CategoryForm() {
  const [state, formAction] = useActionState(createCategoryAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
    }
  }, [state]);

  const fieldError = (name: string) =>
    state?.success === false ? state.fieldErrors?.[name]?.[0] : undefined;

  return (
    <form ref={formRef} action={formAction} className="space-y-5">
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}
      {state?.success && <Alert variant="success">Catégorie créée avec succès.</Alert>}

      <Field label="Nom" htmlFor="name" error={fieldError("name")} required>
        <Input id="name" name="name" required />
      </Field>
      <Field label="Slug" htmlFor="slug" error={fieldError("slug")} hint="minuscules, tirets uniquement" required>
        <Input id="slug" name="slug" required pattern="[a-z0-9-]+" />
      </Field>
      <Field label="Description" htmlFor="description" hint="Optionnel">
        <Textarea id="description" name="description" rows={2} />
      </Field>
      <label className="flex items-center gap-2.5 text-sm text-slate-700">
        <Checkbox name="isActive" defaultChecked />
        Catégorie active
      </label>

      <SubmitButton pendingLabel="Création...">Créer la catégorie</SubmitButton>
    </form>
  );
}
