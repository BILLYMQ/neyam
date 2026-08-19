"use client";

import { useActionState, useEffect } from "react";
import { saveJobPreferencesAction } from "@/lib/actions/jobs";
import { useToast } from "@/components/ui/toast";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { CAMEROON_CITIES, EMPLOYMENT_TYPE_LABELS } from "@/lib/constants";
import { EMPLOYMENT_TYPES } from "@/lib/validations/jobs";
import type { ActionResult, JobPreferences } from "@/types";

const initialState: ActionResult | null = null;

export function JobPreferencesForm({ preferences }: { preferences: JobPreferences | null }) {
  const [state, formAction] = useActionState(saveJobPreferencesAction, initialState);
  const { showToast } = useToast();

  useEffect(() => {
    if (state?.success) {
      showToast("Préférences d'emploi enregistrées.", "success");
    }
  }, [state, showToast]);

  return (
    <form action={formAction} className="space-y-6">
      {state && !state.success && !state.fieldErrors && <Alert variant="error">{state.error}</Alert>}

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <Checkbox name="activelyLooking" defaultChecked={preferences?.actively_looking ?? true} />
        Je recherche activement un emploi
      </label>

      <Field label="Situation professionnelle" htmlFor="employmentStatus" hint="Optionnel">
        <Input
          id="employmentStatus"
          name="employmentStatus"
          defaultValue={preferences?.employment_status ?? ""}
          placeholder="Ex : en poste, en recherche, étudiant..."
        />
      </Field>

      <Field label="Disponible à partir de" htmlFor="availableFrom" hint="Optionnel">
        <Input
          id="availableFrom"
          name="availableFrom"
          type="date"
          defaultValue={preferences?.available_from ?? ""}
        />
      </Field>

      <Field label="Salaire minimum souhaité (FCFA)" htmlFor="minimumSalary" hint="Optionnel">
        <Input
          id="minimumSalary"
          name="minimumSalary"
          type="number"
          min={0}
          defaultValue={preferences?.minimum_salary ?? ""}
        />
      </Field>

      <div>
        <p className="mb-2 text-sm font-medium text-slate-700">Villes préférées</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {CAMEROON_CITIES.map((city) => (
            <label key={city} className="flex items-center gap-2 text-sm text-slate-700">
              <Checkbox
                name="preferredCities"
                value={city}
                defaultChecked={preferences?.preferred_cities?.includes(city)}
              />
              {city}
            </label>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-slate-700">Types de contrat souhaités</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {EMPLOYMENT_TYPES.map((type) => (
            <label key={type} className="flex items-center gap-2 text-sm text-slate-700">
              <Checkbox
                name="preferredEmploymentTypes"
                value={type}
                defaultChecked={preferences?.preferred_employment_types?.includes(type)}
              />
              {EMPLOYMENT_TYPE_LABELS[type]}
            </label>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <Checkbox name="willingToRelocate" defaultChecked={preferences?.willing_to_relocate} />
        Je suis disposé(e) à déménager
      </label>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <Checkbox name="remoteAllowed" defaultChecked={preferences?.remote_allowed} />
        J&apos;accepte le télétravail
      </label>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <Checkbox
            name="profileVisibleToRecruiters"
            className="mt-0.5"
            defaultChecked={preferences?.profile_visible_to_recruiters}
          />
          <span>
            <span className="font-medium">Rendre mon profil visible aux recruteurs</span>
            <br />
            Les entreprises pourront me trouver via la recherche de candidats NEYAM Emploi et
            m&apos;inviter à postuler. Vos documents d&apos;identité et vos revenus restent toujours privés.
          </span>
        </label>
      </div>

      <SubmitButton pendingLabel="Enregistrement...">Enregistrer mes préférences</SubmitButton>
    </form>
  );
}
