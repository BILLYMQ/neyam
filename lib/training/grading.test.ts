import { describe, expect, it } from "vitest";
import { computeAssessmentResult, isAnswerCorrect } from "./grading";

describe("isAnswerCorrect — choix (single/multiple/true_false)", () => {
  it("valide un choix unique correct", () => {
    expect(
      isAnswerCorrect({
        type: "single_choice",
        correctOptionIds: ["a"],
        submittedOptionIds: ["a"],
      }),
    ).toBe(true);
  });

  it("rejette un choix unique incorrect", () => {
    expect(
      isAnswerCorrect({
        type: "single_choice",
        correctOptionIds: ["a"],
        submittedOptionIds: ["b"],
      }),
    ).toBe(false);
  });

  it("valide un choix multiple exact (tout ou rien)", () => {
    expect(
      isAnswerCorrect({
        type: "multiple_choice",
        correctOptionIds: ["a", "b"],
        submittedOptionIds: ["b", "a"],
      }),
    ).toBe(true);
  });

  it("rejette un choix multiple partiel", () => {
    expect(
      isAnswerCorrect({
        type: "multiple_choice",
        correctOptionIds: ["a", "b"],
        submittedOptionIds: ["a"],
      }),
    ).toBe(false);
  });

  it("rejette un choix multiple avec une option en trop", () => {
    expect(
      isAnswerCorrect({
        type: "multiple_choice",
        correctOptionIds: ["a", "b"],
        submittedOptionIds: ["a", "b", "c"],
      }),
    ).toBe(false);
  });

  it("rejette une non-réponse", () => {
    expect(
      isAnswerCorrect({
        type: "single_choice",
        correctOptionIds: ["a"],
        submittedOptionIds: [],
      }),
    ).toBe(false);
  });

  it("rejette toujours si aucune option n'est marquée correcte (question mal configurée)", () => {
    expect(
      isAnswerCorrect({
        type: "single_choice",
        correctOptionIds: [],
        submittedOptionIds: [],
      }),
    ).toBe(false);
  });

  it("valide true_false", () => {
    expect(
      isAnswerCorrect({ type: "true_false", correctOptionIds: ["vrai"], submittedOptionIds: ["vrai"] }),
    ).toBe(true);
  });
});

describe("isAnswerCorrect — short_answer", () => {
  it("valide une réponse acceptée insensible à la casse et aux espaces", () => {
    expect(
      isAnswerCorrect({
        type: "short_answer",
        acceptedAnswers: ["Douala"],
        submittedText: "  douala  ",
      }),
    ).toBe(true);
  });

  it("rejette une réponse non acceptée", () => {
    expect(
      isAnswerCorrect({
        type: "short_answer",
        acceptedAnswers: ["Douala"],
        submittedText: "Yaoundé",
      }),
    ).toBe(false);
  });

  it("rejette une réponse vide", () => {
    expect(
      isAnswerCorrect({ type: "short_answer", acceptedAnswers: ["Douala"], submittedText: "   " }),
    ).toBe(false);
  });
});

describe("computeAssessmentResult", () => {
  it("calcule le score de référence et la réussite", () => {
    const result = computeAssessmentResult(
      [
        { points: 1, correct: true },
        { points: 1, correct: true },
        { points: 2, correct: true },
      ],
      70,
    );
    expect(result.score).toBe(100);
    expect(result.passed).toBe(true);
  });

  it("calcule un score partiel et l'échec", () => {
    const result = computeAssessmentResult(
      [
        { points: 1, correct: true },
        { points: 1, correct: false },
        { points: 2, correct: false },
      ],
      70,
    );
    expect(result.score).toBe(25);
    expect(result.passed).toBe(false);
  });

  it("arrondit le score à 2 décimales", () => {
    const result = computeAssessmentResult(
      [
        { points: 1, correct: true },
        { points: 1, correct: false },
        { points: 1, correct: false },
      ],
      50,
    );
    expect(result.score).toBe(33.33);
  });

  it("le score est exactement égal au seuil de réussite (limite incluse)", () => {
    const result = computeAssessmentResult([{ points: 1, correct: true }], 100);
    expect(result.score).toBe(100);
    expect(result.passed).toBe(true);
  });

  it("gère un examen sans questions sans diviser par zéro", () => {
    const result = computeAssessmentResult([], 70);
    expect(result.score).toBe(0);
    expect(result.passed).toBe(false);
  });
});
