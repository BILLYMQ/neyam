"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createQuestionAction } from "@/lib/actions/training";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { QUESTION_TYPE_LABELS } from "@/lib/constants";
import { QUESTION_TYPES } from "@/lib/validations/training";
import type { QuestionType } from "@/types";

interface OptionDraft {
  label: string;
  isCorrect: boolean;
}

export function QuestionForm({ assessmentId, nextPosition }: { assessmentId: string; nextPosition: number }) {
  const [question, setQuestion] = useState("");
  const [type, setType] = useState<QuestionType>("single_choice");
  const [points, setPoints] = useState(1);
  const [options, setOptions] = useState<OptionDraft[]>([
    { label: "", isCorrect: false },
    { label: "", isCorrect: false },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function updateOption(index: number, patch: Partial<OptionDraft>) {
    setOptions((prev) => prev.map((o, i) => (i === index ? { ...o, ...patch } : o)));
  }

  function toggleCorrect(index: number) {
    setOptions((prev) =>
      prev.map((o, i) =>
        type === "multiple_choice"
          ? i === index
            ? { ...o, isCorrect: !o.isCorrect }
            : o
          : { ...o, isCorrect: i === index },
      ),
    );
  }

  function addOption() {
    setOptions((prev) => [...prev, { label: "", isCorrect: false }]);
  }

  function removeOption(index: number) {
    setOptions((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSubmit() {
    setError(null);
    setSuccess(false);
    startTransition(async () => {
      const result = await createQuestionAction({
        assessmentId,
        question,
        questionType: type,
        position: nextPosition,
        points,
        options: options.filter((o) => o.label.trim() !== ""),
      });
      if (!result.success) {
        setError(result.error);
        return;
      }
      setSuccess(true);
      setQuestion("");
      setOptions([
        { label: "", isCorrect: false },
        { label: "", isCorrect: false },
      ]);
      router.refresh();
    });
  }

  return (
    <div className="space-y-3 rounded-lg border border-slate-200 p-4">
      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">Question ajoutée.</Alert>}

      <Field label="Question" htmlFor="new-question" required>
        <Input id="new-question" value={question} onChange={(e) => setQuestion(e.target.value)} required />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Type" htmlFor="new-question-type">
          <Select
            id="new-question-type"
            value={type}
            onChange={(e) => setType(e.target.value as QuestionType)}
          >
            {QUESTION_TYPES.map((t) => (
              <option key={t} value={t}>
                {QUESTION_TYPE_LABELS[t]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Points" htmlFor="new-question-points">
          <Input
            type="number"
            id="new-question-points"
            min={1}
            value={points}
            onChange={(e) => setPoints(Number(e.target.value))}
          />
        </Field>
      </div>

      {type !== "short_answer" && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-600">Options de réponse</p>
          {options.map((option, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type={type === "multiple_choice" ? "checkbox" : "radio"}
                name="correct-option"
                checked={option.isCorrect}
                onChange={() => toggleCorrect(index)}
                className="h-4 w-4 text-brand-600"
              />
              <Input
                value={option.label}
                onChange={(e) => updateOption(index, { label: e.target.value })}
                placeholder={`Option ${index + 1}`}
              />
              {options.length > 2 && (
                <Button type="button" variant="ghost" size="sm" onClick={() => removeOption(index)}>
                  ✕
                </Button>
              )}
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addOption}>
            Ajouter une option
          </Button>
        </div>
      )}

      {type === "short_answer" && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-600">
            Réponses acceptées (une par ligne, insensible à la casse)
          </p>
          {options.map((option, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                value={option.label}
                onChange={(e) => updateOption(index, { label: e.target.value, isCorrect: true })}
                placeholder={`Réponse acceptée ${index + 1}`}
              />
              {options.length > 1 && (
                <Button type="button" variant="ghost" size="sm" onClick={() => removeOption(index)}>
                  ✕
                </Button>
              )}
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addOption}>
            Ajouter une réponse acceptée
          </Button>
        </div>
      )}

      <Button size="sm" onClick={handleSubmit} disabled={isPending || !question.trim()}>
        {isPending ? "Ajout..." : "Ajouter la question"}
      </Button>
    </div>
  );
}
