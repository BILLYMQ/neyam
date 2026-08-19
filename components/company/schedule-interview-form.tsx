"use client";

import { useActionState, useEffect, useState } from "react";
import { scheduleInterviewAction } from "@/lib/actions/jobs";
import { useAutoCloseOnSuccess } from "@/hooks/use-auto-close-on-success";
import { useToast } from "@/components/ui/toast";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { JOB_INTERVIEW_TYPE_LABELS } from "@/lib/constants";
import type { ActionResult } from "@/types";

const initialState: ActionResult<string> | null = null;

export function ScheduleInterviewForm({ applicationId }: { applicationId: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState(scheduleInterviewAction, initialState);
  const { showToast } = useToast();

  useAutoCloseOnSuccess(state, setOpen);

  useEffect(() => {
    if (state?.success) {
      showToast("Entretien planifié.", "success");
    }
  }, [state, showToast]);

  if (!open) {
    return (
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        Planifier un entretien
      </Button>
    );
  }

  return (
    <form action={formAction} className="space-y-3 rounded-lg border border-slate-200 p-4">
      <input type="hidden" name="applicationId" value={applicationId} />
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Type" htmlFor="interviewType" required>
          <Select id="interviewType" name="interviewType" defaultValue="video">
            {Object.entries(JOB_INTERVIEW_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Date et heure" htmlFor="scheduledAt" required>
          <Input id="scheduledAt" name="scheduledAt" type="datetime-local" required />
        </Field>
      </div>
      <Field label="Durée (minutes)" htmlFor="durationMinutes">
        <Input id="durationMinutes" name="durationMinutes" type="number" min={5} defaultValue={30} />
      </Field>
      <Field label="Lieu" htmlFor="location" hint="Optionnel — pour un entretien en personne">
        <Input id="location" name="location" />
      </Field>
      <Field label="Lien de visioconférence" htmlFor="meetingUrl" hint="Optionnel">
        <Input id="meetingUrl" name="meetingUrl" type="url" placeholder="https://" />
      </Field>

      <div className="flex gap-2">
        <SubmitButton size="sm" pendingLabel="Planification...">
          Planifier
        </SubmitButton>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
