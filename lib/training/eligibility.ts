/**
 * Miroirs TypeScript purs des règles de décision appliquées côté serveur
 * par `evaluate_certification_eligibility()`, `evaluate_badge_eligibility()`
 * et `recompute_enrollment_status()`
 * (supabase/migrations/20260813090005_phase4_functions.sql).
 *
 * Non autoritaires : utilisés pour la prévisualisation UI (ex. checklist
 * d'éligibilité au badge, section 37 du brief) et pour tester les règles
 * de décision sans base de données. La décision réelle est toujours prise
 * côté serveur.
 */

export interface CertificationEligibilityInput {
  workerVerified: boolean;
  courseConfigured: boolean;
  courseCompleted: boolean;
}

export function evaluateCertificationEligibility(
  input: CertificationEligibilityInput,
): { eligible: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (!input.workerVerified) reasons.push("worker_not_verified");
  if (!input.courseConfigured) {
    reasons.push("no_course_configured");
  } else if (!input.courseCompleted) {
    reasons.push("course_not_completed");
  }
  return { eligible: reasons.length === 0, reasons };
}

export type ExistingBadgeState =
  | "none"
  | "pending"
  | "active"
  | "suspended"
  | "expired"
  | "revoked"
  | "lost";

export interface BadgeEligibilityInput {
  workerVerified: boolean;
  accountActive: boolean;
  generalTrainingCertified: boolean;
  existingBadgeStatus: ExistingBadgeState;
}

export function evaluateBadgeEligibility(
  input: BadgeEligibilityInput,
): { eligible: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (!input.workerVerified) reasons.push("worker_not_verified");
  if (!input.accountActive) reasons.push("account_not_active");
  if (!input.generalTrainingCertified) reasons.push("general_training_not_certified");
  if (input.existingBadgeStatus === "active" || input.existingBadgeStatus === "suspended") {
    reasons.push("badge_already_active");
  }
  return { eligible: reasons.length === 0, reasons };
}

export type PracticalOutcome = "not_required" | "pending" | "passed" | "failed";
export type EnrollmentOutcome = "completed" | "failed" | "in_progress" | "unchanged";

export interface EnrollmentCompletionInput {
  requiredModulesDone: boolean;
  hasAssessment: boolean;
  assessmentPassed: boolean;
  assessmentExhaustedFailed: boolean;
  practical: PracticalOutcome;
  hasStartedAnything: boolean;
}

export function computeEnrollmentOutcome(input: EnrollmentCompletionInput): EnrollmentOutcome {
  const assessmentOk = !input.hasAssessment || input.assessmentPassed;
  const practicalOk = input.practical === "not_required" || input.practical === "passed";

  if (input.requiredModulesDone && assessmentOk && practicalOk) {
    return "completed";
  }
  if (input.assessmentExhaustedFailed || input.practical === "failed") {
    return "failed";
  }
  if (input.hasStartedAnything) {
    return "in_progress";
  }
  return "unchanged";
}
