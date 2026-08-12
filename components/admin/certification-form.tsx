"use client";

import { useActionState } from "react";
import { createCertificationAction } from "@/lib/actions/certifications";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult, Skill } from "@/types";

const initialState: ActionResult | null = null;

export function CertificationForm({ skills }: { skills: Skill[] }) {
  const [state, formAction] = useActionState(createCertificationAction, initialState);

  if (state?.success) {
    return <Alert variant="success">Certification créée.</Alert>;
  }

  return (
    <form action={formAction} className="space-y-4">
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Field label="Titre" htmlFor="cert-title" required>
        <Input name="title" id="cert-title" required />
      </Field>

      <Field label="Code" htmlFor="cert-code" required hint="Majuscules, chiffres et tirets uniquement.">
        <Input name="code" id="cert-code" required />
      </Field>

      <Field label="Description" htmlFor="cert-description">
        <Textarea name="description" id="cert-description" rows={3} />
      </Field>

      <Field label="Compétence liée" htmlFor="cert-skill">
        <Select name="skillId" id="cert-skill" defaultValue="">
          <option value="">Aucune</option>
          {skills.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field
        label="Durée de validité (mois)"
        htmlFor="cert-validity"
        hint="Laisser vide si la certification n'expire jamais."
      >
        <Input type="number" name="validityMonths" id="cert-validity" min={1} />
      </Field>

      <label className="flex items-center gap-2.5 text-sm text-slate-700">
        <Checkbox name="isActive" defaultChecked />
        Certification active
      </label>

      <SubmitButton size="sm" pendingLabel="Création...">
        Créer la certification
      </SubmitButton>
    </form>
  );
}
