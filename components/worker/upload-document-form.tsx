"use client";

import { useActionState, useEffect, useRef } from "react";
import { uploadDocumentAction } from "@/lib/actions/documents";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { DOCUMENT_TYPE_LABELS } from "@/lib/constants";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;
const TYPES = Object.entries(DOCUMENT_TYPE_LABELS) as [
  keyof typeof DOCUMENT_TYPE_LABELS,
  string,
][];

export function UploadDocumentForm() {
  const [state, formAction] = useActionState(uploadDocumentAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-5">
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}
      {state?.success && <Alert variant="success">Document envoyé avec succès.</Alert>}

      <Field label="Type de document" htmlFor="documentType" required>
        <Select id="documentType" name="documentType" required defaultValue="">
          <option value="" disabled>
            Sélectionnez un type
          </option>
          {TYPES.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </Field>

      <Field
        label="Fichier"
        htmlFor="file"
        hint="PDF, JPG, PNG ou WEBP — 10 Mo maximum"
        required
      >
        <input
          id="file"
          name="file"
          type="file"
          accept="application/pdf,image/jpeg,image/png,image/webp"
          required
          className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-brand-700 hover:file:bg-brand-100"
        />
      </Field>

      <SubmitButton pendingLabel="Envoi en cours...">Envoyer le document</SubmitButton>
    </form>
  );
}
