"use client";

import { useActionState } from "react";
import { submitWorkerCandidacyAction } from "@/lib/actions/candidature";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

async function action(): Promise<ActionResult> {
  return submitWorkerCandidacyAction();
}

export function SubmitCandidacyButton() {
  const [state, formAction] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-3">
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}
      {state?.success && (
        <Alert variant="success">
          Votre candidature a été soumise. Vous serez notifié après vérification par
          l&apos;équipe NEYAM.
        </Alert>
      )}
      {!state?.success && (
        <SubmitButton pendingLabel="Envoi..." size="lg" className="w-full sm:w-auto">
          Soumettre mon profil à NEYAM
        </SubmitButton>
      )}
    </form>
  );
}
