"use client";

import { useActionState, useEffect, useState } from "react";
import { createStaffingRequestAction } from "@/lib/actions/staffing";
import { useAutoCloseOnSuccess } from "@/hooks/use-auto-close-on-success";
import { useToast } from "@/components/ui/toast";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { CAMEROON_CITIES, EMPLOYMENT_TYPE_LABELS } from "@/lib/constants";
import { EMPLOYMENT_TYPES } from "@/lib/validations/jobs";
import type { ActionResult, ServiceCategory } from "@/types";

const initialState: ActionResult<string> | null = null;

export function CreateStaffingRequestForm({
  companyId,
  categories,
}: {
  companyId: string;
  categories: ServiceCategory[];
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState(createStaffingRequestAction, initialState);
  const { showToast } = useToast();

  useAutoCloseOnSuccess(state, setOpen);

  useEffect(() => {
    if (state?.success) {
      showToast("Demande de placement envoyée à l'équipe NEYAM.", "success");
    }
  }, [state, showToast]);

  if (!open) {
    return <Button onClick={() => setOpen(true)}>Demander un placement</Button>;
  }

  return (
    <form action={formAction} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <input type="hidden" name="companyId" value={companyId} />
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Field label="Titre" htmlFor="title" required>
        <Input id="title" name="title" required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nombre de professionnels" htmlFor="numberOfWorkers" required>
          <Input id="numberOfWorkers" name="numberOfWorkers" type="number" min={1} required />
        </Field>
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
      </div>
      <Field label="Description" htmlFor="description" hint="Optionnel">
        <Textarea id="description" name="description" rows={3} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Ville" htmlFor="city" hint="Optionnel">
          <Select id="city" name="city" defaultValue="">
            <option value="">Non précisée</option>
            {CAMEROON_CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Mode d'emploi" htmlFor="employmentMode" required>
          <Select id="employmentMode" name="employmentMode" defaultValue="temporary">
            {EMPLOYMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {EMPLOYMENT_TYPE_LABELS[t]}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date de début" htmlFor="startDate" hint="Optionnel">
          <Input id="startDate" name="startDate" type="date" />
        </Field>
        <Field label="Date de fin" htmlFor="endDate" hint="Optionnel">
          <Input id="endDate" name="endDate" type="date" />
        </Field>
      </div>
      <Field label="Budget par professionnel (FCFA)" htmlFor="budgetPerWorker" hint="Optionnel">
        <Input id="budgetPerWorker" name="budgetPerWorker" type="number" min={0} />
      </Field>
      <Field label="Description des horaires" htmlFor="scheduleDescription" hint="Optionnel">
        <Textarea id="scheduleDescription" name="scheduleDescription" rows={2} />
      </Field>

      <div className="flex gap-2">
        <SubmitButton pendingLabel="Envoi...">Envoyer la demande</SubmitButton>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
