"use client";

import { useActionState } from "react";
import { forgotPasswordAction } from "@/lib/actions/auth";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState(forgotPasswordAction, initialState);

  if (state?.success) {
    return (
      <Alert variant="success">
        Si un compte existe avec cette adresse email, un lien de réinitialisation vient de
        vous être envoyé.
      </Alert>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Field label="Adresse email" htmlFor="email" required>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>

      <SubmitButton pendingLabel="Envoi..." className="w-full" size="lg">
        Envoyer le lien de réinitialisation
      </SubmitButton>
    </form>
  );
}
