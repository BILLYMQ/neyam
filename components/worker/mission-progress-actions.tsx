"use client";

import { useActionState, useState } from "react";
import { updateMissionProgressAction } from "@/lib/actions/missions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult, MissionStatus } from "@/types";

const initialState: ActionResult | null = null;

const NEXT_STEP: Partial<Record<MissionStatus, { status: MissionStatus; label: string }>> = {
  accepted: { status: "on_the_way", label: "Je suis en route" },
  on_the_way: { status: "arrived", label: "Je suis arrivé" },
  arrived: { status: "working", label: "Commencer la mission" },
  working: { status: "completed", label: "Terminer la mission" },
};

export function MissionProgressActions({
  missionId,
  currentStatus,
}: {
  missionId: string;
  currentStatus: MissionStatus;
}) {
  const [showNotes, setShowNotes] = useState(false);
  const [state, formAction] = useActionState(
    async (_prev: ActionResult | null, formData: FormData) =>
      updateMissionProgressAction(
        missionId,
        formData.get("newStatus") as MissionStatus,
        (formData.get("notes") as string) || undefined,
      ),
    initialState,
  );

  const next = NEXT_STEP[currentStatus];

  if (!next) return null;

  if (state?.success) {
    return <Alert variant="success">Statut mis à jour.</Alert>;
  }

  const isCompleting = next.status === "completed";

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="newStatus" value={next.status} />
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      {isCompleting && showNotes && (
        <Textarea name="notes" rows={3} placeholder="Notes de fin de mission (optionnel)" />
      )}

      {isCompleting && !showNotes ? (
        <Button type="button" variant="primary" onClick={() => setShowNotes(true)}>
          {next.label}
        </Button>
      ) : (
        <SubmitButton pendingLabel="Mise à jour...">{next.label}</SubmitButton>
      )}
    </form>
  );
}
