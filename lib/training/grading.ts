/**
 * Miroir TypeScript pur de la logique de notation appliquée par
 * `public.submit_assessment_attempt()`
 * (supabase/migrations/20260813090005_phase4_functions.sql).
 *
 * Ce module n'est PAS autoritaire : la note qui compte est toujours celle
 * calculée côté serveur. Il sert à prévisualiser côté UI et à documenter/
 * tester les règles de notation par des tests unitaires purs, sans base de
 * données.
 *
 * Règles (identiques au serveur) :
 * - single_choice / multiple_choice / true_false : la réponse est correcte
 *   seulement si l'ensemble des options soumises est EXACTEMENT égal à
 *   l'ensemble des options marquées correctes (tout ou rien, pas de crédit
 *   partiel).
 * - short_answer : comparaison insensible à la casse et aux espaces avec
 *   la liste des réponses acceptées (les options marquées correctes).
 */

export type QuestionType = "single_choice" | "multiple_choice" | "true_false" | "short_answer";

export interface ChoiceGradingInput {
  type: Exclude<QuestionType, "short_answer">;
  correctOptionIds: string[];
  submittedOptionIds: string[];
}

export interface ShortAnswerGradingInput {
  type: "short_answer";
  acceptedAnswers: string[];
  submittedText: string;
}

export type GradingInput = ChoiceGradingInput | ShortAnswerGradingInput;

function sortedUnique(values: string[]): string[] {
  return [...values].sort();
}

export function isAnswerCorrect(input: GradingInput): boolean {
  if (input.type === "short_answer") {
    const submitted = input.submittedText.trim().toLowerCase();
    if (submitted === "") return false;
    return input.acceptedAnswers.some((a) => a.trim().toLowerCase() === submitted);
  }

  const correct = sortedUnique(input.correctOptionIds);
  const submitted = sortedUnique(input.submittedOptionIds);
  if (correct.length === 0) return false;
  if (correct.length !== submitted.length) return false;
  return correct.every((id, index) => id === submitted[index]);
}

export interface GradedQuestion {
  points: number;
  correct: boolean;
}

export interface AssessmentResult {
  score: number;
  passed: boolean;
}

/** Reproduit `round((earned / total) * 100, 2)` et `score >= passing_score`. */
export function computeAssessmentResult(
  questions: GradedQuestion[],
  passingScore: number,
): AssessmentResult {
  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);
  const earnedPoints = questions.reduce((sum, q) => sum + (q.correct ? q.points : 0), 0);
  const score = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 10000) / 100 : 0;
  return { score, passed: score >= passingScore };
}
