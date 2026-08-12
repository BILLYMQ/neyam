"use client";

import { useActionState } from "react";
import { createCourseAction } from "@/lib/actions/training";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { DELIVERY_MODE_LABELS, SKILL_LEVEL_LABELS } from "@/lib/constants";
import { DELIVERY_MODES, TRAINING_LEVELS } from "@/lib/validations/training";
import type { ActionResult, Certification, ServiceCategory, Skill } from "@/types";

const initialState: ActionResult<string> | null = null;

export function CourseForm({
  categories,
  skills,
  certifications,
}: {
  categories: ServiceCategory[];
  skills: Skill[];
  certifications: Certification[];
}) {
  const [state, formAction] = useActionState(createCourseAction, initialState);

  if (state?.success) {
    return <Alert variant="success">Formation créée.</Alert>;
  }

  return (
    <form action={formAction} className="space-y-4">
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Field label="Titre" htmlFor="title" required>
        <Input name="title" id="title" required />
      </Field>

      <Field label="Slug" htmlFor="slug" required hint="Utilisé dans l'URL publique (/formations/...).">
        <Input name="slug" id="slug" required />
      </Field>

      <Field label="Description" htmlFor="description">
        <Textarea name="description" id="description" rows={3} />
      </Field>

      <Field label="Catégorie" htmlFor="categoryId">
        <Select name="categoryId" id="categoryId" defaultValue="">
          <option value="">Aucune</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Compétence liée" htmlFor="skillId">
        <Select name="skillId" id="skillId" defaultValue="">
          <option value="">Aucune</option>
          {skills.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Niveau" htmlFor="level">
        <Select name="level" id="level" defaultValue="beginner">
          {TRAINING_LEVELS.map((level) => (
            <option key={level} value={level}>
              {SKILL_LEVEL_LABELS[level]}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Durée (heures)" htmlFor="durationHours">
        <Input type="number" name="durationHours" id="durationHours" min={0} />
      </Field>

      <Field label="Mode" htmlFor="deliveryMode">
        <Select name="deliveryMode" id="deliveryMode" defaultValue="online">
          {DELIVERY_MODES.map((mode) => (
            <option key={mode} value={mode}>
              {DELIVERY_MODE_LABELS[mode]}
            </option>
          ))}
        </Select>
      </Field>

      <label className="flex items-center gap-2.5 text-sm text-slate-700">
        <Checkbox name="certificationEnabled" />
        Formation certifiante
      </label>

      <Field label="Certification délivrée" htmlFor="certificationId">
        <Select name="certificationId" id="certificationId" defaultValue="">
          <option value="">Aucune</option>
          {certifications.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Score minimum de progression (%)" htmlFor="passingScore">
        <Input type="number" name="passingScore" id="passingScore" min={0} max={100} />
      </Field>

      <label className="flex items-center gap-2.5 text-sm text-slate-700">
        <Checkbox name="isActive" defaultChecked />
        Formation active (visible publiquement)
      </label>

      <SubmitButton size="sm" pendingLabel="Création...">
        Créer la formation
      </SubmitButton>
    </form>
  );
}
