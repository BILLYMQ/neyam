"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signInAction } from "@/lib/actions/auth";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

export function SignInForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState(signInAction, initialState);

  return (
    <form action={formAction} className="space-y-5">
      {next && <input type="hidden" name="next" value={next} />}
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Field label="Adresse email" htmlFor="email" required>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>

      <Field label="Mot de passe" htmlFor="password" required>
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>

      <div className="flex justify-end">
        <Link href="/mot-de-passe-oublie" className="text-sm font-medium text-brand-600 hover:text-brand-700">
          Mot de passe oublié ?
        </Link>
      </div>

      <SubmitButton pendingLabel="Connexion..." className="w-full" size="lg">
        Se connecter
      </SubmitButton>
    </form>
  );
}
