"use client";

import { useActionState, useEffect, useState } from "react";
import { sendJobOfferAction } from "@/lib/actions/jobs";
import { useAutoCloseOnSuccess } from "@/hooks/use-auto-close-on-success";
import { useToast } from "@/components/ui/toast";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { EMPLOYMENT_TYPE_LABELS } from "@/lib/constants";
import { EMPLOYMENT_TYPES } from "@/lib/validations/jobs";
import type { ActionResult } from "@/types";

const initialState: ActionResult<string> | null = null;

export function SendOfferForm({ applicationId }: { applicationId: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState(sendJobOfferAction, initialState);
  const { showToast } = useToast();

  useAutoCloseOnSuccess(state, setOpen);

  useEffect(() => {
    if (state?.success) {
      showToast("Offre envoyée au candidat.", "success");
    }
  }, [state, showToast]);

  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        Envoyer une offre d&apos;embauche
      </Button>
    );
  }

  return (
    <form action={formAction} className="space-y-3 rounded-lg border border-slate-200 p-4">
      <input type="hidden" name="applicationId" value={applicationId} />
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Salaire proposé (FCFA)" htmlFor="salary" required>
          <Input id="salary" name="salary" type="number" min={1} required />
        </Field>
        <Field label="Type de contrat" htmlFor="employmentType" required>
          <Select id="employmentType" name="employmentType" defaultValue="">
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
      <Field label="Date de début" htmlFor="startDate" hint="Optionnel">
        <Input id="startDate" name="startDate" type="date" />
      </Field>
      <Field label="Message" htmlFor="message" hint="Optionnel">
        <Textarea id="message" name="message" rows={3} />
      </Field>
      <Field label="Expire le" htmlFor="expiresAt" hint="Optionnel">
        <Input id="expiresAt" name="expiresAt" type="datetime-local" />
      </Field>

      <div className="flex gap-2">
        <SubmitButton size="sm" pendingLabel="Envoi...">
          Envoyer l&apos;offre
        </SubmitButton>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
