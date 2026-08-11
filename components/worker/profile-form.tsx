"use client";

import { useActionState } from "react";
import { updateWorkerProfileAction } from "@/lib/actions/profile";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { CAMEROON_CITIES } from "@/lib/constants";
import type { ActionResult, Profile, Worker } from "@/types";

const initialState: ActionResult | null = null;

export function ProfileForm({ profile, worker }: { profile: Profile; worker: Worker }) {
  const [state, formAction] = useActionState(updateWorkerProfileAction, initialState);

  const fieldError = (name: string) =>
    state?.success === false ? state.fieldErrors?.[name]?.[0] : undefined;

  return (
    <form action={formAction} className="space-y-6">
      {state?.success && <Alert variant="success">Votre profil a été mis à jour.</Alert>}
      {state && !state.success && !state.fieldErrors && (
        <Alert variant="error">{state.error}</Alert>
      )}

      <div>
        <h2 className="text-sm font-semibold text-slate-900">Informations personnelles</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field label="Prénom" htmlFor="firstName" error={fieldError("firstName")} required>
            <Input id="firstName" name="firstName" defaultValue={profile.first_name} required />
          </Field>
          <Field label="Nom" htmlFor="lastName" error={fieldError("lastName")} required>
            <Input id="lastName" name="lastName" defaultValue={profile.last_name} required />
          </Field>
          <Field label="Téléphone" htmlFor="phone" error={fieldError("phone")} required>
            <Input id="phone" name="phone" type="tel" defaultValue={profile.phone ?? ""} required />
          </Field>
          <Field label="Ville" htmlFor="city" error={fieldError("city")} required>
            <Select id="city" name="city" defaultValue={profile.city ?? ""} required>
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
            <Input id="district" name="district" defaultValue={profile.district ?? ""} />
          </Field>
        </div>
      </div>

      <div className="border-t border-slate-100 pt-6">
        <h2 className="text-sm font-semibold text-slate-900">Informations professionnelles</h2>
        <div className="mt-4 space-y-5">
          <Field
            label="Titre professionnel"
            htmlFor="professionalTitle"
            error={fieldError("professionalTitle")}
            hint="Ex : Électricien bâtiment, Cuisinière événementielle..."
            required
          >
            <Input
              id="professionalTitle"
              name="professionalTitle"
              defaultValue={worker.professional_title ?? ""}
              required
            />
          </Field>
          <Field label="Biographie" htmlFor="bio" error={fieldError("bio")} hint="Optionnel">
            <Textarea id="bio" name="bio" rows={4} defaultValue={worker.bio ?? ""} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Années d'expérience"
              htmlFor="yearsExperience"
              error={fieldError("yearsExperience")}
              required
            >
              <Input
                id="yearsExperience"
                name="yearsExperience"
                type="number"
                min={0}
                max={80}
                defaultValue={worker.years_experience ?? ""}
                required
              />
            </Field>
            <label className="flex items-center gap-2.5 self-end pb-2.5 text-sm text-slate-700">
              <Checkbox name="canTravel" defaultChecked={worker.can_travel} />
              Je peux me déplacer pour les missions
            </label>
          </div>
        </div>
      </div>

      <SubmitButton pendingLabel="Enregistrement..." size="lg">
        Enregistrer les modifications
      </SubmitButton>
    </form>
  );
}
