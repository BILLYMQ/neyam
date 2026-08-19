"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setJobApplicationQuestionsAction } from "@/lib/actions/jobs";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import type { JobApplicationQuestion, JobApplicationQuestionType } from "@/types";

interface DraftQuestion {
  key: string;
  question: string;
  questionType: JobApplicationQuestionType;
  required: boolean;
}

const QUESTION_TYPE_LABELS: Record<JobApplicationQuestionType, string> = {
  text: "Réponse courte",
  textarea: "Réponse longue",
  yes_no: "Oui / Non",
  single_choice: "Choix unique",
  multiple_choice: "Choix multiple",
  number: "Nombre",
};

export function JobPostQuestionsForm({
  jobPostId,
  existingQuestions,
}: {
  jobPostId: string;
  existingQuestions: JobApplicationQuestion[];
}) {
  const [questions, setQuestions] = useState<DraftQuestion[]>(() =>
    existingQuestions.map((q) => ({
      key: q.id,
      question: q.question,
      questionType: q.question_type,
      required: q.required,
    })),
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function addQuestion() {
    setQuestions((prev) => [
      ...prev,
      { key: `new-${Date.now()}`, question: "", questionType: "text", required: false },
    ]);
  }

  function removeQuestion(key: string) {
    setQuestions((prev) => prev.filter((q) => q.key !== key));
  }

  function updateQuestion(key: string, patch: Partial<DraftQuestion>) {
    setQuestions((prev) => prev.map((q) => (q.key === key ? { ...q, ...patch } : q)));
  }

  function handleSave() {
    setError(null);
    const cleaned = questions.filter((q) => q.question.trim().length > 0);
    startTransition(async () => {
      const result = await setJobApplicationQuestionsAction(
        jobPostId,
        cleaned.map((q) => ({
          question: q.question.trim(),
          questionType: q.questionType,
          required: q.required,
        })),
      );
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      {error && <Alert variant="error">{error}</Alert>}

      {questions.map((q) => (
        <div key={q.key} className="space-y-2 rounded-lg border border-slate-200 p-3">
          <Input
            value={q.question}
            onChange={(e) => updateQuestion(q.key, { question: e.target.value })}
            placeholder="Intitulé de la question"
          />
          <div className="flex flex-wrap items-center gap-3">
            <Select
              value={q.questionType}
              onChange={(e) =>
                updateQuestion(q.key, { questionType: e.target.value as JobApplicationQuestionType })
              }
              className="w-auto"
            >
              {Object.entries(QUESTION_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <Checkbox
                checked={q.required}
                onChange={(e) => updateQuestion(q.key, { required: e.target.checked })}
              />
              Obligatoire
            </label>
            <Button type="button" variant="ghost" size="sm" onClick={() => removeQuestion(q.key)}>
              Supprimer
            </Button>
          </div>
        </div>
      ))}

      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={addQuestion}>
          Ajouter une question
        </Button>
        <Button size="sm" onClick={handleSave} disabled={isPending}>
          {isPending ? "Enregistrement..." : "Enregistrer les questions"}
        </Button>
      </div>
    </div>
  );
}
