"use client";

import { useActionState } from "react";
import { updateLocationAction } from "@/lib/actions/availability";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { CAMEROON_CITIES } from "@/lib/constants";
import type { ActionResult, WorkerLocation } from "@/types";

const initialState: ActionResult | null = null;

export function LocationForm({ location }: { location: WorkerLocation | null }) {
  const [state, formAction] = useActionState(updateLocationAction, initialState);

  const fieldError = (name: string) =>
    state?.success === false ? state.fieldErrors?.[name]?.[0] : undefined;

  return (
    <form action={formAction} className="space-y-5">
      {state?.success && <Alert variant="success">Votre zone d&apos;intervention a été enregistrée.</Alert>}
      {state && !state.success && !state.fieldErrors && <Alert variant="error">{state.error}</Alert>}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Ville" htmlFor="city" error={fieldError("city")} hint="Optionnel — sinon votre ville de profil est utilisée">
          <Select id="city" name="city" defaultValue={location?.city ?? ""}>
            <option value="">Non précisé</option>
            {CAMEROON_CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Quartier" htmlFor="district" error={fieldError("district")} hint="Optionnel">
          <Input id="district" name="district" defaultValue={location?.district ?? ""} />
        </Field>
        <Field
          label="Latitude"
          htmlFor="latitude"
          error={fieldError("latitude")}
          hint="Optionnel — GPS non requis"
        >
          <Input
            id="latitude"
            name="latitude"
            type="number"
            step="0.000001"
            defaultValue={location?.latitude ?? ""}
          />
        </Field>
        <Field
          label="Longitude"
          htmlFor="longitude"
          error={fieldError("longitude")}
          hint="Optionnel — GPS non requis"
        >
          <Input
            id="longitude"
            name="longitude"
            type="number"
            step="0.000001"
            defaultValue={location?.longitude ?? ""}
          />
        </Field>
        <Field
          label="Rayon de déplacement (km)"
          htmlFor="travelRadiusKm"
          error={fieldError("travelRadiusKm")}
          hint="Optionnel"
        >
          <Input
            id="travelRadiusKm"
            name="travelRadiusKm"
            type="number"
            min={0}
            max={500}
            defaultValue={location?.travel_radius_km ?? ""}
          />
        </Field>
      </div>

      <label className="flex items-center gap-2.5 text-sm text-slate-700">
        <Checkbox name="acceptsTravel" defaultChecked={location?.accepts_travel ?? false} />
        J&apos;accepte de me déplacer en dehors de ma zone habituelle
      </label>

      <SubmitButton pendingLabel="Enregistrement...">Enregistrer ma zone</SubmitButton>
    </form>
  );
}
