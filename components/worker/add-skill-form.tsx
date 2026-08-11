"use client";

import { useActionState, useEffect, useRef } from "react";
import { addWorkerSkillAction } from "@/lib/actions/skills";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { SKILL_LEVEL_LABELS } from "@/lib/constants";
import type { ActionResult, Skill } from "@/types";

const initialState: ActionResult | null = null;
const LEVELS = Object.entries(SKILL_LEVEL_LABELS) as [keyof typeof SKILL_LEVEL_LABELS, string][];

export function AddSkillForm({ availableSkills }: { availableSkills: Skill[] }) {
  const [state, formAction] = useActionState(addWorkerSkillAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
    }
  }, [state]);

  const fieldError = (name: string) =>
    state?.success === false ? state.fieldErrors?.[name]?.[0] : undefined;

  if (availableSkills.length === 0) {
    return (
      <Alert variant="info">
        Toutes les compétences disponibles ont déjà été ajoutées à votre profil.
      </Alert>
    );
  }

  return (
    <form ref={formRef} action={formAction} className="space-y-5">
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Field label="Compétence" htmlFor="skillId" error={fieldError("skillId")} required>
        <Select id="skillId" name="skillId" required defaultValue="">
          <option value="" disabled>
            Sélectionnez une compétence
          </option>
          {availableSkills.map((skill) => (
            <option key={skill.id} value={skill.id}>
              {skill.name}
            </option>
          ))}
        </Select>
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Niveau" htmlFor="experienceLevel" error={fieldError("experienceLevel")} required>
          <Select id="experienceLevel" name="experienceLevel" required defaultValue="beginner">
            {LEVELS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="Années d'expérience"
          htmlFor="yearsExperience"
          error={fieldError("yearsExperience")}
          hint="Optionnel"
        >
          <Input id="yearsExperience" name="yearsExperience" type="number" min={0} max={80} />
        </Field>
      </div>

      <label className="flex items-center gap-2.5 text-sm text-slate-700">
        <Checkbox name="isPrimary" />
        Définir comme compétence principale
      </label>

      <SubmitButton pendingLabel="Ajout...">Ajouter la compétence</SubmitButton>
    </form>
  );
}
