"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createJobPostAction } from "@/lib/actions/jobs";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { CAMEROON_CITIES, EMPLOYMENT_TYPE_LABELS, SALARY_PERIOD_LABELS, WORKPLACE_TYPE_LABELS } from "@/lib/constants";
import { EMPLOYMENT_TYPES, SALARY_PERIODS, WORKPLACE_TYPES } from "@/lib/validations/jobs";
import type { ActionResult, ServiceCategory } from "@/types";

const initialState: ActionResult<string> | null = null;

export function CreateJobPostForm({
  companyId,
  categories,
}: {
  companyId: string;
  categories: ServiceCategory[];
}) {
  const [state, formAction] = useActionState(createJobPostAction, initialState);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      router.push(`/entreprise/offres/${state.data}`);
    }
  }, [state, router]);

  const fieldError = (name: string) =>
    state?.success === false ? state.fieldErrors?.[name]?.[0] : undefined;

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="companyId" value={companyId} />
      {state && !state.success && !state.fieldErrors && <Alert variant="error">{state.error}</Alert>}

      <Field label="Titre du poste" htmlFor="title" error={fieldError("title")} required>
        <Input id="title" name="title" required />
      </Field>

      <Field label="Description" htmlFor="description" error={fieldError("description")} required>
        <Textarea id="description" name="description" rows={5} required />
      </Field>

      <Field
        label="Responsabilités"
        htmlFor="responsibilities"
        error={fieldError("responsibilities")}
        hint="Optionnel"
      >
        <Textarea id="responsibilities" name="responsibilities" rows={4} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Catégorie" htmlFor="categoryId" hint="Optionnel">
          <Select id="categoryId" name="categoryId" defaultValue="">
            <option value="">Aucune</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Type de contrat" htmlFor="employmentType" error={fieldError("employmentType")} required>
          <Select id="employmentType" name="employmentType" required defaultValue="">
            <option value="" disabled>
              Sélectionnez
            </option>
            {EMPLOYMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {EMPLOYMENT_TYPE_LABELS[t]}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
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
        <Field label="Mode de travail" htmlFor="workplaceType" required>
          <Select id="workplaceType" name="workplaceType" defaultValue="onsite">
            {WORKPLACE_TYPES.map((t) => (
              <option key={t} value={t}>
                {WORKPLACE_TYPE_LABELS[t]}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Salaire min. (FCFA)" htmlFor="salaryMin" hint="Optionnel">
          <Input id="salaryMin" name="salaryMin" type="number" min={0} />
        </Field>
        <Field label="Salaire max. (FCFA)" htmlFor="salaryMax" hint="Optionnel">
          <Input id="salaryMax" name="salaryMax" type="number" min={0} />
        </Field>
        <Field label="Période" htmlFor="salaryPeriod" required>
          <Select id="salaryPeriod" name="salaryPeriod" defaultValue="monthly">
            {SALARY_PERIODS.map((p) => (
              <option key={p} value={p}>
                {SALARY_PERIOD_LABELS[p]}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Postes disponibles" htmlFor="positionsAvailable" required>
          <Input id="positionsAvailable" name="positionsAvailable" type="number" min={1} defaultValue={1} />
        </Field>
        <Field label="Expérience min. (années)" htmlFor="experienceYearsMin" hint="Optionnel">
          <Input id="experienceYearsMin" name="experienceYearsMin" type="number" min={0} />
        </Field>
      </div>

      <Field label="Niveau d'études" htmlFor="educationLevel" hint="Optionnel">
        <Input id="educationLevel" name="educationLevel" />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Date limite de candidature" htmlFor="applicationDeadline" hint="Optionnel">
          <Input id="applicationDeadline" name="applicationDeadline" type="date" />
        </Field>
        <Field label="Date de début souhaitée" htmlFor="expectedStartDate" hint="Optionnel">
          <Input id="expectedStartDate" name="expectedStartDate" type="date" />
        </Field>
      </div>

      <SubmitButton pendingLabel="Création..." size="lg">
        Créer l&apos;offre (brouillon)
      </SubmitButton>
    </form>
  );
}
