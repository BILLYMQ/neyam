"use client";

import { useActionState } from "react";
import { updatePresenceAction } from "@/lib/actions/availability";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { WORKER_PRESENCE_LABELS } from "@/lib/constants";
import type { ActionResult, WorkerPresenceStatus } from "@/types";

const initialState: ActionResult | null = null;
const STATUSES = Object.entries(WORKER_PRESENCE_LABELS) as [WorkerPresenceStatus, string][];

export function PresenceForm({ currentStatus }: { currentStatus: WorkerPresenceStatus }) {
  const [state, formAction] = useActionState(updatePresenceAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state?.success && <Alert variant="success">Votre statut a été mis à jour.</Alert>}
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Select name="status" defaultValue={currentStatus}>
        {STATUSES.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>

      <SubmitButton pendingLabel="Mise à jour...">Mettre à jour mon statut</SubmitButton>
    </form>
  );
}
