"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  saveApplicationDraftAction,
  submitApplicationAnswersAction,
  submitJobApplicationAction,
} from "@/lib/actions/jobs";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useToast } from "@/components/ui/toast";
import type { JobApplicationAnswer, JobApplicationQuestion } from "@/types";

interface ApplicationDraftFormProps {
  applicationId: string;
  initialCoverMessage: string;
  initialSalaryExpectation: number | null;
  initialAvailableFrom: string;
  questions: JobApplicationQuestion[];
  existingAnswers: JobApplicationAnswer[];
}

export function ApplicationDraftForm({
  applicationId,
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
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const a of existingAnswers) {
      map[a.question_id] = a.answer_text ?? String(a.answer_number ?? "");
    }
    return map;
  });
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const { showToast } = useToast();

  async function persist(): Promise<boolean> {
    const draftResult = await saveApplicationDraftAction(null, buildFormData());
    if (!draftResult.success) {
      setError(draftResult.error);
      return false;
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

  function buildFormData(): FormData {
    const fd = new FormData();
    fd.set("applicationId", applicationId);
    fd.set("coverMessage", coverMessage);
    fd.set("salaryExpectation", salaryExpectation);
    fd.set("availableFrom", availableFrom);
    return fd;
  }

  function handleSaveDraft() {
    setError(null);
    startTransition(async () => {
      const ok = await persist();
      if (ok) {
        showToast("Brouillon enregistré.", "success");
        router.refresh();
      }
    });
  }

  function handleSubmitApplication() {
    setError(null);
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

  return (
    <div className="space-y-6">
      {error && <Alert variant="error">{error}</Alert>}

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

      {questions.length > 0 && (
        <div className="space-y-4 border-t border-slate-100 pt-4">
          <p className="text-sm font-semibold text-slate-900">Questions de l&apos;entreprise</p>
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
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={handleSaveDraft} disabled={isPending}>
          {isPending ? "..." : "Enregistrer le brouillon"}
        </Button>
        <Button onClick={handleSubmitApplication} disabled={isPending}>
          {isPending ? "Envoi..." : "Envoyer ma candidature"}
        </Button>
      </div>
    </div>
  );
}
