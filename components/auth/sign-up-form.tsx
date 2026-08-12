"use client";

import { useActionState } from "react";
import { signUpAction } from "@/lib/actions/auth";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult, PublicSignupRole } from "@/types";

const initialState: ActionResult | null = null;

export function SignUpForm({ role }: { role: PublicSignupRole }) {
  const [state, formAction] = useActionState(signUpAction, initialState);

  if (state?.success) {
    return (
      <Alert variant="success">
        Votre compte a bien été créé. Vérifiez votre boîte email et cliquez sur le lien de
        confirmation pour activer votre compte, puis connectez-vous.
      </Alert>
    );
  }

  const fieldError = (name: string) =>
    state?.success === false ? state.fieldErrors?.[name]?.[0] : undefined;

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="role" value={role} />
      {state && !state.success && !state.fieldErrors && (
        <Alert variant="error">{state.error}</Alert>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Prénom" htmlFor="firstName" error={fieldError("firstName")} required>
          <Input id="firstName" name="firstName" autoComplete="given-name" required />
        </Field>
        <Field label="Nom" htmlFor="lastName" error={fieldError("lastName")} required>
          <Input id="lastName" name="lastName" autoComplete="family-name" required />
        </Field>
      </div>

      <Field label="Adresse email" htmlFor="email" error={fieldError("email")} required>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>

      <Field label="Téléphone" htmlFor="phone" error={fieldError("phone")} hint="Optionnel">
        <Input id="phone" name="phone" type="tel" autoComplete="tel" />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Mot de passe" htmlFor="password" error={fieldError("password")} required>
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
      </div>

      <label className="flex items-start gap-2.5 text-sm text-slate-600">
        <Checkbox name="acceptTerms" required className="mt-0.5" />
        <span>
          J&apos;accepte les conditions d&apos;utilisation et la politique de confidentialité de
          NEYAM.
        </span>
      </label>
      {fieldError("acceptTerms") && (
        <p className="text-xs font-medium text-red-600">{fieldError("acceptTerms")}</p>
      )}

      <SubmitButton pendingLabel="Création du compte..." className="w-full" size="lg">
        Créer mon compte
      </SubmitButton>
    </form>
  );
}
