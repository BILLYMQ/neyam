"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  saveApplicationDraftAction,
  submitApplicationAnswersAction,
  submitJobApplicationAction,
} from "@/lib/actions/jobs";
import { attachDocumentToApplicationAction } from "@/lib/actions/candidate-documents";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useToast } from "@/components/ui/toast";
import type { CandidateDocument, JobApplicationAnswer, JobApplicationQuestion } from "@/types";

const STEPS = ["Profil", "Expérience", "Documents", "Questions", "Vérification", "Soumission"] as const;

interface ApplicationDraftFormProps {
  applicationId: string;
  jobTitle: string;
  companyName: string;
  candidateName: string;
  professionalTitle: string | null;
  skillNames: string[];
  experienceSummaries: string[];
  educationSummaries: string[];
  candidateDocuments: CandidateDocument[];
  initialDocumentId: string | null;
  initialCoverMessage: string;
  initialSalaryExpectation: number | null;
  initialAvailableFrom: string;
  questions: JobApplicationQuestion[];
  existingAnswers: JobApplicationAnswer[];
}

export function ApplicationDraftForm({
  applicationId,
  jobTitle,
  companyName,
  candidateName,
  professionalTitle,
  skillNames,
  experienceSummaries,
  educationSummaries,
  candidateDocuments,
  initialDocumentId,
  initialCoverMessage,
  initialSalaryExpectation,
  initialAvailableFrom,
  questions,
  existingAnswers,
}: ApplicationDraftFormProps) {
  const [coverMessage, setCoverMessage] = useState(initialCoverMessage);
  const [salaryExpectation, setSalaryExpectation] = useState(
    initialSalaryExpectation !== null ? String(initialSalaryExpectation) : "",
  );
  const [availableFrom, setAvailableFrom] = useState(initialAvailableFrom);
  const [documentId, setDocumentId] = useState(initialDocumentId ?? "");
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const a of existingAnswers) {
      map[a.question_id] = a.answer_text ?? String(a.answer_number ?? "");
    }
    return map;
  });
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const { showToast } = useToast();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstRender = useRef(true);

  const cvOptions = candidateDocuments.filter((d) => d.document_type === "cv");

  async function persist(): Promise<boolean> {
    const fd = new FormData();
    fd.set("applicationId", applicationId);
    fd.set("coverMessage", coverMessage);
    fd.set("salaryExpectation", salaryExpectation);
    fd.set("availableFrom", availableFrom);

    const draftResult = await saveApplicationDraftAction(null, fd);
    if (!draftResult.success) {
      setError(draftResult.error);
      return false;
    }

    if (documentId) {
      const attachResult = await attachDocumentToApplicationAction(applicationId, documentId, "cv");
      if (!attachResult.success) {
        setError(attachResult.error);
        return false;
      }
    }

    if (questions.length > 0) {
      const answersResult = await submitApplicationAnswersAction(
        applicationId,
        questions.map((q) => ({
          questionId: q.id,
          answerText: answers[q.id] || undefined,
        })),
      );
      if (!answersResult.success) {
        setError(answersResult.error);
        return false;
      }
    }

    return true;
  }

  // Autosave : sauvegarde silencieuse 900ms après la dernière frappe (§8).
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      startTransition(async () => {
        const ok = await persist();
        if (ok) setSavedAt(new Date());
      });
    }, 900);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coverMessage, salaryExpectation, availableFrom, documentId, JSON.stringify(answers)]);

  function handleSubmitApplication() {
    setError(null);
    if (cvOptions.length > 0 && !documentId) {
      setError("Choisissez un CV pour cette candidature.");
      return;
    }
    for (const q of questions) {
      if (q.required && !answers[q.id]?.trim()) {
        setError(`Veuillez répondre à la question : « ${q.question} »`);
        return;
      }
    }
    startTransition(async () => {
      const ok = await persist();
      if (!ok) return;
      const submitResult = await submitJobApplicationAction(applicationId);
      if (!submitResult.success) {
        setError(submitResult.error);
        return;
      }
      showToast("Candidature envoyée !", "success");
      router.refresh();
    });
  }

  const selectedCv = cvOptions.find((d) => d.id === documentId);

  return (
    <div className="space-y-8">
      {/* Stepper visuel — ancre vers chaque section, rien à ressaisir pour
          Profil/Expérience (déjà dans le compte du candidat). */}
      <ol className="flex flex-wrap gap-2 text-xs">
        {STEPS.map((step, index) => (
          <li key={step}>
            <a
              href={`#step-${index + 1}`}
              className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-600 hover:border-brand-300 hover:text-brand-700"
            >
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-slate-100 text-[10px]">
                {index + 1}
              </span>
              {step}
            </a>
          </li>
        ))}
      </ol>

      {error && <Alert variant="error">{error}</Alert>}

      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>
          {isPending ? "Enregistrement..." : savedAt ? `Enregistré à ${savedAt.toLocaleTimeString("fr-FR")}` : ""}
        </span>
      </div>

      <section id="step-1" className="space-y-2">
        <h2 className="text-sm font-semibold text-slate-900">1. Profil</h2>
        <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 text-sm text-slate-700">
          <p className="font-medium">{candidateName}</p>
          {professionalTitle && <p className="text-slate-600">{professionalTitle}</p>}
          {skillNames.length > 0 && (
            <p className="mt-1 text-xs text-slate-500">Compétences : {skillNames.join(", ")}</p>
          )}
        </div>
      </section>

      <section id="step-2" className="space-y-2">
        <h2 className="text-sm font-semibold text-slate-900">2. Expérience</h2>
        {experienceSummaries.length === 0 && educationSummaries.length === 0 ? (
          <p className="text-sm text-slate-500">
            Aucune expérience renseignée — complétez votre CV NEYAM pour enrichir votre dossier.
          </p>
        ) : (
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 text-sm text-slate-700">
            {experienceSummaries.map((s) => (
              <p key={s}>{s}</p>
            ))}
            {educationSummaries.map((s) => (
              <p key={s}>{s}</p>
            ))}
          </div>
        )}
      </section>

      <section id="step-3" className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">3. Documents</h2>
        {cvOptions.length === 0 ? (
          <Alert variant="warning">
            Aucun CV disponible. Ajoutez-en un dans Mes documents emploi avant de soumettre.
          </Alert>
        ) : (
          <Field label="CV utilisé pour cette candidature" htmlFor="documentId" required>
            <Select id="documentId" value={documentId} onChange={(e) => setDocumentId(e.target.value)}>
              <option value="">Sélectionnez un CV</option>
              {cvOptions.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.label || doc.file_name || "CV"}
                  {doc.is_primary ? " (principal)" : ""}
                </option>
              ))}
            </Select>
          </Field>
        )}

        <Field label="Message de motivation" htmlFor="coverMessage" hint="Optionnel mais recommandé">
          <Textarea
            id="coverMessage"
            rows={5}
            value={coverMessage}
            onChange={(e) => setCoverMessage(e.target.value)}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Prétention salariale (FCFA)" htmlFor="salaryExpectation" hint="Optionnel">
            <Input
              id="salaryExpectation"
              type="number"
              min={0}
              value={salaryExpectation}
              onChange={(e) => setSalaryExpectation(e.target.value)}
            />
          </Field>
          <Field label="Disponible à partir de" htmlFor="availableFrom" hint="Optionnel">
            <Input
              id="availableFrom"
              type="date"
              value={availableFrom}
              onChange={(e) => setAvailableFrom(e.target.value)}
            />
          </Field>
        </div>
      </section>

      {questions.length > 0 && (
        <section id="step-4" className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">4. Questions de l&apos;entreprise</h2>
          {questions.map((q) => (
            <Field
              key={q.id}
              label={q.question}
              htmlFor={`question-${q.id}`}
              required={q.required}
              hint={
                q.question_type === "single_choice" || q.question_type === "multiple_choice"
                  ? Array.isArray(q.options)
                    ? `Options : ${(q.options as string[]).join(", ")}`
                    : undefined
                  : undefined
              }
            >
              {q.question_type === "yes_no" ? (
                <Select
                  id={`question-${q.id}`}
                  value={answers[q.id] ?? ""}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                >
                  <option value="">Sélectionnez</option>
                  <option value="oui">Oui</option>
                  <option value="non">Non</option>
                </Select>
              ) : q.question_type === "number" ? (
                <Input
                  id={`question-${q.id}`}
                  type="number"
                  value={answers[q.id] ?? ""}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                />
              ) : q.question_type === "single_choice" && Array.isArray(q.options) ? (
                <Select
                  id={`question-${q.id}`}
                  value={answers[q.id] ?? ""}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                >
                  <option value="">Sélectionnez</option>
                  {(q.options as string[]).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </Select>
              ) : q.question_type === "text" ? (
                <Input
                  id={`question-${q.id}`}
                  value={answers[q.id] ?? ""}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                />
              ) : (
                <Textarea
                  id={`question-${q.id}`}
                  rows={2}
                  value={answers[q.id] ?? ""}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                />
              )}
            </Field>
          ))}
        </section>
      )}

      <section id="step-5" className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-5">
        <h2 className="text-sm font-semibold text-slate-900">5. Vérifier ma candidature</h2>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">Offre</dt>
            <dd className="text-slate-800">{jobTitle}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Entreprise</dt>
            <dd className="text-slate-800">{companyName}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">CV choisi</dt>
            <dd className="text-slate-800">
              {selectedCv ? selectedCv.label || selectedCv.file_name : "Non choisi"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Disponibilité</dt>
            <dd className="text-slate-800">{availableFrom || "Non précisée"}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Prétention salariale</dt>
            <dd className="text-slate-800">
              {salaryExpectation ? `${Number(salaryExpectation).toLocaleString("fr-FR")} FCFA` : "Non précisée"}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-slate-500">Message de motivation</dt>
            <dd className="whitespace-pre-line text-slate-800">{coverMessage || "Aucun"}</dd>
          </div>
        </dl>
      </section>

      <section id="step-6" className="flex flex-wrap gap-3">
        <h2 className="sr-only">6. Soumission</h2>
        <Button onClick={handleSubmitApplication} disabled={isPending} size="lg">
          {isPending ? "Envoi..." : "Soumettre ma candidature"}
        </Button>
      </section>
    </div>
  );
}
