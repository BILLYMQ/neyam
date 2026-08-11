"use client";

import { useActionState } from "react";
import Link from "next/link";
import { resetPasswordAction } from "@/lib/actions/auth";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

export function ResetPasswordForm() {
  const [state, formAction] = useActionState(resetPasswordAction, initialState);

  if (state?.success) {
    return (
      <div className="space-y-4">
        <Alert variant="success">
          Votre mot de passe a été mis à jour avec succès.
        </Alert>
        <Link
          href="/connexion"
          className="block text-center text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          Se connecter
        </Link>
      </div>
    );
  }

  const fieldError = (name: string) =>
    state?.success === false ? state.fieldErrors?.[name]?.[0] : undefined;

  return (
    <form action={formAction} className="space-y-5">
      {state && !state.success && !state.fieldErrors && (
        <Alert variant="error">{state.error}</Alert>
      )}

      <Field label="Nouveau mot de passe" htmlFor="password" error={fieldError("password")} required>
        <Input id="password" name="password" type="password" autoComplete="new-password" required />
      </Field>
      <Field
        label="Confirmer le mot de passe"
        htmlFor="confirmPassword"
        error={fieldError("confirmPassword")}
        required
      >
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
        />
      </Field>

      <SubmitButton pendingLabel="Mise à jour..." className="w-full" size="lg">
        Réinitialiser le mot de passe
      </SubmitButton>
    </form>
  );
}
