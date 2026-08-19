"use client";

import { useActionState, useEffect, useState } from "react";
import { reportJobPostAction } from "@/lib/actions/jobs";
import { useAutoCloseOnSuccess } from "@/hooks/use-auto-close-on-success";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { JOB_REPORT_REASON_LABELS } from "@/lib/constants";
import type { ActionResult } from "@/types";

const REASONS = Object.keys(JOB_REPORT_REASON_LABELS) as (keyof typeof JOB_REPORT_REASON_LABELS)[];
const initialState: ActionResult | null = null;

export function ReportJobPostButton({ jobPostId }: { jobPostId: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState(reportJobPostAction, initialState);
  const { showToast } = useToast();

  useAutoCloseOnSuccess(state, setOpen);

  useEffect(() => {
    if (state?.success) {
      showToast("Signalement envoyé. Merci pour votre vigilance.", "success");
    }
  }, [state, showToast]);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-xs font-medium text-slate-400 hover:text-red-600"
      >
        Signaler cette offre
      </button>
    );
  }

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="jobPostId" value={jobPostId} />
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}
      <Field label="Motif du signalement" htmlFor="reason" required>
        <Select id="reason" name="reason" required defaultValue="">
          <option value="" disabled>
            Sélectionnez un motif
          </option>
          {REASONS.map((reason) => (
            <option key={reason} value={reason}>
              {JOB_REPORT_REASON_LABELS[reason]}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Détails" htmlFor="details" hint="Optionnel">
        <Textarea id="details" name="details" rows={3} />
      </Field>
      <div className="flex gap-2">
        <SubmitButton size="sm" pendingLabel="Envoi...">
          Envoyer
        </SubmitButton>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
