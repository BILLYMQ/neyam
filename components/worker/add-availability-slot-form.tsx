"use client";

import { useActionState, useEffect, useRef } from "react";
import { addAvailabilitySlotAction } from "@/lib/actions/availability";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { WEEKDAY_LABELS } from "@/lib/constants";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

export function AddAvailabilitySlotForm() {
  const [state, formAction] = useActionState(addAvailabilitySlotAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Field label="Jour" htmlFor="weekday" required>
        <Select id="weekday" name="weekday" required defaultValue="1">
          {WEEKDAY_LABELS.map((label, index) => (
            <option key={label} value={index}>
              {label}
            </option>
          ))}
        </Select>
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Début" htmlFor="startTime" required>
          <Input id="startTime" name="startTime" type="time" required defaultValue="08:00" />
        </Field>
        <Field label="Fin" htmlFor="endTime" required>
          <Input id="endTime" name="endTime" type="time" required defaultValue="17:00" />
        </Field>
      </div>

      <SubmitButton pendingLabel="Ajout...">Ajouter ce créneau</SubmitButton>
    </form>
  );
}
