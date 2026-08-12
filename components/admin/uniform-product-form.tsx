"use client";

import { useActionState } from "react";
import { createUniformProductAction } from "@/lib/actions/uniforms";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

export function UniformProductForm() {
  const [state, formAction] = useActionState(createUniformProductAction, initialState);

  if (state?.success) {
    return <Alert variant="success">Produit créé.</Alert>;
  }

  return (
    <form action={formAction} className="space-y-4">
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Field label="Nom" htmlFor="uniform-name" required>
        <Input name="name" id="uniform-name" required />
      </Field>

      <Field label="Description" htmlFor="uniform-description">
        <Textarea name="description" id="uniform-description" rows={2} />
      </Field>

      <Field label="Catégorie" htmlFor="uniform-category">
        <Input name="category" id="uniform-category" placeholder="haut, accessoire..." />
      </Field>

      <Field
        label="Prix (FCFA)"
        htmlFor="uniform-price"
        hint="Laisser vide tant que le prix n'est pas fixé : le produit reste visible mais non commandable."
      >
        <Input type="number" name="price" id="uniform-price" min={0} />
      </Field>

      <Field label="Tailles disponibles" htmlFor="uniform-sizes" hint="Séparées par des virgules (ex. S, M, L, XL).">
        <Input name="sizes" id="uniform-sizes" placeholder="S, M, L, XL, XXL" />
      </Field>

      <label className="flex items-center gap-2.5 text-sm text-slate-700">
        <Checkbox name="isActive" defaultChecked />
        Produit actif
      </label>

      <SubmitButton size="sm" pendingLabel="Création...">
        Créer le produit
      </SubmitButton>
    </form>
  );
}
