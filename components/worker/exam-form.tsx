"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAssessmentQuestionsAction, submitAssessmentAttemptAction } from "@/lib/actions/training";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import type { AssessmentQuestionPublic } from "@/types";

interface GroupedQuestion {
  id: string;
  question: string;
  type: AssessmentQuestionPublic["question_type"];
  options: { id: string; label: string }[];
}

type AnswerValue = { optionIds: string[] } | { text: string };

function groupQuestions(rows: AssessmentQuestionPublic[]): GroupedQuestion[] {
  const map = new Map<string, GroupedQuestion>();
  for (const row of rows) {
    if (!map.has(row.question_id)) {
      map.set(row.question_id, { id: row.question_id, question: row.question, type: row.question_type, options: [] });
    }
    if (row.option_id) {
      map.get(row.question_id)!.options.push({ id: row.option_id, label: row.option_label ?? "" });
    }
  }
  return Array.from(map.values());
}

export function ExamForm({ attemptId, assessmentId }: { attemptId: string; assessmentId: string }) {
  const [questions, setQuestions] = useState<GroupedQuestion[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    getAssessmentQuestionsAction(assessmentId).then((res) => {
      if (cancelled) return;
      if (!res.success) {
        setLoadError(res.error);
        return;
      }
      setQuestions(groupQuestions(res.data));
    });
    return () => {
      cancelled = true;
    };
  }, [assessmentId]);

  function setChoice(questionId: string, optionId: string, multi: boolean) {
    setAnswers((prev) => {
      if (multi) {
        const current = (prev[questionId] as { optionIds: string[] } | undefined)?.optionIds ?? [];
        const next = current.includes(optionId)
          ? current.filter((id) => id !== optionId)
          : [...current, optionId];
        return { ...prev, [questionId]: { optionIds: next } };
      }
      return { ...prev, [questionId]: { optionIds: [optionId] } };
    });
  }

  function setText(questionId: string, text: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: { text } }));
  }

  async function handleSubmit() {
    if (!questions) return;
    setSubmitError(null);
    setIsSubmitting(true);

    const payload = questions.map((q) => {
      const answer = answers[q.id];
      if (q.type === "short_answer") {
        return { question_id: q.id, text: (answer as { text?: string })?.text ?? "" };
      }
      return { question_id: q.id, option_ids: (answer as { optionIds?: string[] })?.optionIds ?? [] };
    });

    const res = await submitAssessmentAttemptAction(attemptId, payload);
    setIsSubmitting(false);
    if (!res.success) {
      setSubmitError(res.error);
      return;
    }
    setResult(res.data);
    router.refresh();
  }

  if (result) {
    return (
      <Alert variant={result.passed ? "success" : "error"}>
        {result.passed
          ? `Examen réussi avec un score de ${result.score}%.`
          : `Examen échoué avec un score de ${result.score}%.`}
      </Alert>
    );
  }

  if (loadError) return <Alert variant="error">{loadError}</Alert>;
  if (!questions) return <Spinner />;

  return (
    <div className="space-y-6">
      {submitError && <Alert variant="error">{submitError}</Alert>}
      {questions.map((q, index) => (
        <Card key={q.id}>
          <CardContent>
            <p className="text-sm font-semibold text-slate-900">
              {index + 1}. {q.question}
            </p>
            <div className="mt-3 space-y-2">
              {q.type === "short_answer" ? (
                <Input
                  value={(answers[q.id] as { text?: string })?.text ?? ""}
                  onChange={(e) => setText(q.id, e.target.value)}
                  placeholder="Votre réponse"
                />
              ) : (
                q.options.map((option) => {
                  const selected = (
                    (answers[q.id] as { optionIds?: string[] })?.optionIds ?? []
                  ).includes(option.id);
                  return (
                    <label key={option.id} className="flex items-center gap-2.5 text-sm text-slate-700">
                      <input
                        type={q.type === "multiple_choice" ? "checkbox" : "radio"}
                        name={q.id}
                        checked={selected}
                        onChange={() => setChoice(q.id, option.id, q.type === "multiple_choice")}
                        className="h-4 w-4 text-brand-600 focus:ring-2 focus:ring-brand-500"
                      />
                      {option.label}
                    </label>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      ))}

      <Button onClick={handleSubmit} disabled={isSubmitting}>
        {isSubmitting ? "Envoi..." : "Soumettre l'examen"}
      </Button>
    </div>
  );
}
