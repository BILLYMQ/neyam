"use client";

import { useActionState } from "react";
import { removeWorkerSkillAction, setPrimarySkillAction } from "@/lib/actions/skills";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

export function SkillRowActions({
  workerSkillId,
  isPrimary,
}: {
  workerSkillId: string;
  isPrimary: boolean;
}) {
  const [, setPrimaryFormAction] = useActionState(
    async () => setPrimarySkillAction(workerSkillId),
    initialState,
  );
  const [, removeFormAction] = useActionState(
    async () => removeWorkerSkillAction(workerSkillId),
    initialState,
  );

  return (
    <div className="flex items-center gap-2">
      {!isPrimary && (
        <form action={setPrimaryFormAction}>
          <SubmitButton variant="outline" size="sm" pendingLabel="...">
            Définir principale
          </SubmitButton>
        </form>
      )}
      <form action={removeFormAction}>
        <SubmitButton variant="ghost" size="sm" pendingLabel="...">
          Supprimer
        </SubmitButton>
      </form>
    </div>
  );
}
