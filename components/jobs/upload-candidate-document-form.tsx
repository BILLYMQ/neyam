"use client";

import { useActionState, useEffect, useRef } from "react";
import { uploadCandidateDocumentAction } from "@/lib/actions/candidate-documents";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { CANDIDATE_DOCUMENT_TYPE_LABELS } from "@/lib/constants";
import type { ActionResult } from "@/types";

const initialState: ActionResult | null = null;
const TYPES = Object.entries(CANDIDATE_DOCUMENT_TYPE_LABELS) as [
  keyof typeof CANDIDATE_DOCUMENT_TYPE_LABELS,
  string,
][];

export function UploadCandidateDocumentForm() {
  const [state, formAction] = useActionState(uploadCandidateDocumentAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
    }
  }, [state]);

  const fieldError = (name: string) =>
    state?.success === false ? state.fieldErrors?.[name]?.[0] : undefined;

  return (
    <form ref={formRef} action={formAction} className="space-y-5">
      {state && !state.success && !state.fieldErrors && <Alert variant="error">{state.error}</Alert>}
      {state?.success && <Alert variant="success">Document envoyé avec succès.</Alert>}

      <Field label="Type de document" htmlFor="documentType" error={fieldError("documentType")} required>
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
        label="Libellé"
        htmlFor="label"
        hint="Optionnel — ex : « CV mécanicien », « CV logistique »"
      >
        <Input id="label" name="label" maxLength={120} />
      </Field>

      <Field
        label="Fichier"
        htmlFor="file"
        hint="PDF, JPG, PNG ou WEBP — 10 Mo maximum. Jamais votre CNI ou passeport ici."
        error={fieldError("file")}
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

      <SubmitButton pendingLabel="Envoi en cours...">Ajouter le document</SubmitButton>
    </form>
  );
}
