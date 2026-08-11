"use client";

import { useActionState, useEffect, useRef } from "react";
import { submitContactAction } from "@/lib/actions/contact";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;

export function ContactForm() {
  const [state, formAction] = useActionState(submitContactAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-5">
      {state?.success && (
        <Alert variant="success">
          Votre message a bien été envoyé. Notre équipe vous répondra rapidement.
        </Alert>
      )}
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <Field label="Nom complet" htmlFor="name" error={state?.success === false ? state.fieldErrors?.name?.[0] : undefined} required>
        <Input id="name" name="name" autoComplete="name" required />
      </Field>

      <Field label="Adresse email" htmlFor="email" error={state?.success === false ? state.fieldErrors?.email?.[0] : undefined} required>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>

      <Field label="Objet" htmlFor="subject" error={state?.success === false ? state.fieldErrors?.subject?.[0] : undefined} required>
        <Input id="subject" name="subject" required />
      </Field>

      <Field label="Message" htmlFor="message" error={state?.success === false ? state.fieldErrors?.message?.[0] : undefined} required>
        <Textarea id="message" name="message" rows={5} required />
      </Field>

      <SubmitButton pendingLabel="Envoi en cours..." size="lg">
        Envoyer le message
      </SubmitButton>
    </form>
  );
}
