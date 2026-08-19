"use client";

import { useActionState, useEffect, useRef } from "react";
import { createJobAlertAction } from "@/lib/actions/job-alerts";
import { useToast } from "@/components/ui/toast";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { CAMEROON_CITIES, EMPLOYMENT_TYPE_LABELS, JOB_ALERT_FREQUENCY_LABELS, WORKPLACE_TYPE_LABELS } from "@/lib/constants";
import { EMPLOYMENT_TYPES, WORKPLACE_TYPES } from "@/lib/validations/jobs";
import type { ActionResult, ServiceCategory, Skill } from "@/types";

const initialState: ActionResult<string> | null = null;

export function CreateJobAlertForm({
  categories,
  skills,
}: {
  categories: ServiceCategory[];
  skills: Skill[];
}) {
  const [state, formAction] = useActionState(createJobAlertAction, initialState);
  const { showToast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      showToast("Alerte créée.", "success");
      formRef.current?.reset();
    }
  }, [state, showToast]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Field label="Titre de recherche" htmlFor="jobTitleKeyword" hint="Optionnel — ex : mécanicien">
        <Input id="jobTitleKeyword" name="jobTitleKeyword" />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Catégorie" htmlFor="categoryId" hint="Optionnel">
          <Select id="categoryId" name="categoryId" defaultValue="">
            <option value="">Toutes</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Compétence" htmlFor="skillId" hint="Optionnel">
          <Select id="skillId" name="skillId" defaultValue="">
            <option value="">Toutes</option>
            {skills.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Ville" htmlFor="city" hint="Optionnel">
          <Select id="city" name="city" defaultValue="">
            <option value="">Toutes</option>
            {CAMEROON_CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Type de contrat" htmlFor="employmentType" hint="Optionnel">
          <Select id="employmentType" name="employmentType" defaultValue="">
            <option value="">Tous</option>
            {EMPLOYMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {EMPLOYMENT_TYPE_LABELS[t]}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Mode de travail" htmlFor="workplaceType" hint="Optionnel">
          <Select id="workplaceType" name="workplaceType" defaultValue="">
            <option value="">Tous</option>
            {WORKPLACE_TYPES.map((t) => (
              <option key={t} value={t}>
                {WORKPLACE_TYPE_LABELS[t]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Salaire minimum (FCFA)" htmlFor="minimumSalary" hint="Optionnel">
          <Input id="minimumSalary" name="minimumSalary" type="number" min={0} />
        </Field>
      </div>

      <Field label="Fréquence" htmlFor="frequency" required>
        <Select id="frequency" name="frequency" defaultValue="daily">
          {Object.entries(JOB_ALERT_FREQUENCY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </Field>

      <SubmitButton pendingLabel="Création...">Créer l&apos;alerte</SubmitButton>
    </form>
  );
}
