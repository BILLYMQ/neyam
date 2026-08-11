"use client";

import { useActionState } from "react";
import { createServiceRequestAction } from "@/lib/actions/service-requests";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { CAMEROON_CITIES, REQUEST_URGENCY_LABELS } from "@/lib/constants";
import { MAX_REQUEST_IMAGES, URGENCY_LEVELS } from "@/lib/validations/service-requests";
import type { ActionResult, ServiceCategory } from "@/types";

const initialState: ActionResult | null = null;

export function CreateRequestForm({ categories }: { categories: ServiceCategory[] }) {
  const [state, formAction] = useActionState(createServiceRequestAction, initialState);

  const fieldError = (name: string) =>
    state?.success === false ? state.fieldErrors?.[name]?.[0] : undefined;

  return (
    <form action={formAction} className="space-y-6">
      {state && !state.success && !state.fieldErrors && <Alert variant="error">{state.error}</Alert>}

      <Field label="Catégorie" htmlFor="categoryId" error={fieldError("categoryId")} required>
        <Select id="categoryId" name="categoryId" required defaultValue="">
          <option value="" disabled>
            Sélectionnez une catégorie
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field
        label="Titre de la demande"
        htmlFor="title"
        error={fieldError("title")}
        hint="Ex : Réparation fuite d'eau cuisine"
        required
      >
        <Input id="title" name="title" required />
      </Field>

      <Field label="Description" htmlFor="description" error={fieldError("description")} hint="Optionnel">
        <Textarea id="description" name="description" rows={4} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Ville" htmlFor="city" error={fieldError("city")} required>
          <Select id="city" name="city" required defaultValue="">
            <option value="" disabled>
              Sélectionnez une ville
            </option>
            {CAMEROON_CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Quartier" htmlFor="district" error={fieldError("district")} hint="Optionnel">
          <Input id="district" name="district" />
        </Field>
      </div>

      <Field label="Adresse précise" htmlFor="address" error={fieldError("address")} hint="Optionnel">
        <Input id="address" name="address" />
      </Field>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Date souhaitée" htmlFor="preferredDate" error={fieldError("preferredDate")} hint="Optionnel">
          <Input id="preferredDate" name="preferredDate" type="date" />
        </Field>
        <Field label="Heure souhaitée" htmlFor="preferredTime" error={fieldError("preferredTime")} hint="Optionnel">
          <Input id="preferredTime" name="preferredTime" type="time" />
        </Field>
        <Field label="Urgence" htmlFor="urgency" error={fieldError("urgency")} required>
          <Select id="urgency" name="urgency" defaultValue="normal">
            {URGENCY_LEVELS.map((level) => (
              <option key={level} value={level}>
                {REQUEST_URGENCY_LABELS[level]}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field
        label="Budget estimé (FCFA)"
        htmlFor="estimatedBudget"
        error={fieldError("estimatedBudget")}
        hint="Optionnel"
      >
        <Input id="estimatedBudget" name="estimatedBudget" type="number" min={0} />
      </Field>

      <Field
        label="Photos"
        htmlFor="photos"
        hint={`Optionnel — jusqu'à ${MAX_REQUEST_IMAGES} photos (JPG, PNG ou WEBP)`}
      >
        <input
          id="photos"
          name="photos"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-brand-700 hover:file:bg-brand-100"
        />
      </Field>

      <SubmitButton pendingLabel="Envoi de la demande..." size="lg">
        Envoyer ma demande
      </SubmitButton>
    </form>
  );
}
