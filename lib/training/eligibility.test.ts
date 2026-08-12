import { describe, expect, it } from "vitest";
import {
  computeEnrollmentOutcome,
  evaluateBadgeEligibility,
  evaluateCertificationEligibility,
} from "./eligibility";

describe("evaluateCertificationEligibility", () => {
  it("est éligible quand tout est réuni", () => {
    const result = evaluateCertificationEligibility({
      workerVerified: true,
      courseConfigured: true,
      courseCompleted: true,
    });
    expect(result.eligible).toBe(true);
    expect(result.reasons).toEqual([]);
  });

  it("refuse un worker non vérifié", () => {
    const result = evaluateCertificationEligibility({
      workerVerified: false,
      courseConfigured: true,
      courseCompleted: true,
    });
    expect(result.eligible).toBe(false);
    expect(result.reasons).toContain("worker_not_verified");
  });

  it("refuse si aucune formation n'est configurée pour cette certification", () => {
    const result = evaluateCertificationEligibility({
      workerVerified: true,
      courseConfigured: false,
      courseCompleted: false,
    });
    expect(result.eligible).toBe(false);
    expect(result.reasons).toEqual(["no_course_configured"]);
  });

  it("refuse si la formation n'est pas terminée", () => {
    const result = evaluateCertificationEligibility({
      workerVerified: true,
      courseConfigured: true,
      courseCompleted: false,
    });
    expect(result.eligible).toBe(false);
    expect(result.reasons).toEqual(["course_not_completed"]);
  });

  it("cumule plusieurs raisons de refus", () => {
    const result = evaluateCertificationEligibility({
      workerVerified: false,
      courseConfigured: true,
      courseCompleted: false,
    });
    expect(result.reasons).toEqual(["worker_not_verified", "course_not_completed"]);
  });
});

describe("evaluateBadgeEligibility", () => {
  const eligibleBase = {
    workerVerified: true,
    accountActive: true,
    generalTrainingCertified: true,
    existingBadgeStatus: "none" as const,
  };

  it("est éligible quand toutes les conditions sont réunies", () => {
    expect(evaluateBadgeEligibility(eligibleBase).eligible).toBe(true);
  });

  it("refuse un worker non vérifié", () => {
    const result = evaluateBadgeEligibility({ ...eligibleBase, workerVerified: false });
    expect(result.reasons).toContain("worker_not_verified");
  });

  it("refuse un compte non actif", () => {
    const result = evaluateBadgeEligibility({ ...eligibleBase, accountActive: false });
    expect(result.reasons).toContain("account_not_active");
  });

  it("refuse sans la formation générale certifiée", () => {
    const result = evaluateBadgeEligibility({ ...eligibleBase, generalTrainingCertified: false });
    expect(result.reasons).toContain("general_training_not_certified");
  });

  it("refuse si un badge est déjà actif", () => {
    const result = evaluateBadgeEligibility({ ...eligibleBase, existingBadgeStatus: "active" });
    expect(result.reasons).toContain("badge_already_active");
  });

  it("refuse si un badge est suspendu (doit être réactivé, pas réémis)", () => {
    const result = evaluateBadgeEligibility({ ...eligibleBase, existingBadgeStatus: "suspended" });
    expect(result.reasons).toContain("badge_already_active");
  });

  it("autorise la réémission après un badge perdu, révoqué ou expiré", () => {
    for (const status of ["lost", "revoked", "expired", "pending"] as const) {
      const result = evaluateBadgeEligibility({ ...eligibleBase, existingBadgeStatus: status });
      expect(result.eligible).toBe(true);
    }
  });
});

describe("computeEnrollmentOutcome", () => {
  it("termine quand modules, examen et pratique sont tous validés", () => {
    expect(
      computeEnrollmentOutcome({
        requiredModulesDone: true,
        hasAssessment: true,
        assessmentPassed: true,
        assessmentExhaustedFailed: false,
        practical: "passed",
        hasStartedAnything: true,
      }),
    ).toBe("completed");
  });

  it("termine sans examen ni pratique requis dès que les modules sont faits", () => {
    expect(
      computeEnrollmentOutcome({
        requiredModulesDone: true,
        hasAssessment: false,
        assessmentPassed: false,
        assessmentExhaustedFailed: false,
        practical: "not_required",
        hasStartedAnything: true,
      }),
    ).toBe("completed");
  });

  it("échoue quand les tentatives d'examen sont épuisées sans succès", () => {
    expect(
      computeEnrollmentOutcome({
        requiredModulesDone: true,
        hasAssessment: true,
        assessmentPassed: false,
        assessmentExhaustedFailed: true,
        practical: "not_required",
        hasStartedAnything: true,
      }),
    ).toBe("failed");
  });

  it("échoue quand la pratique est échouée", () => {
    expect(
      computeEnrollmentOutcome({
        requiredModulesDone: true,
        hasAssessment: false,
        assessmentPassed: false,
        assessmentExhaustedFailed: false,
        practical: "failed",
        hasStartedAnything: true,
      }),
    ).toBe("failed");
  });

  it("reste en cours tant que les modules ne sont pas terminés", () => {
    expect(
      computeEnrollmentOutcome({
        requiredModulesDone: false,
        hasAssessment: false,
        assessmentPassed: false,
        assessmentExhaustedFailed: false,
        practical: "not_required",
        hasStartedAnything: true,
      }),
    ).toBe("in_progress");
  });

  it("ne change rien tant que rien n'a démarré", () => {
    expect(
      computeEnrollmentOutcome({
        requiredModulesDone: false,
        hasAssessment: false,
        assessmentPassed: false,
        assessmentExhaustedFailed: false,
        practical: "not_required",
        hasStartedAnything: false,
      }),
    ).toBe("unchanged");
  });
});
