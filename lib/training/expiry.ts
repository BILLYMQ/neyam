/**
 * Calcul de l'état d'expiration affiché — miroir pur des expressions CASE
 * utilisées par `get_certificate_public()`, `get_badge_public()`,
 * `refresh_expired_certifications()` / `refresh_expired_badges()` et
 * `notify_expiring_certifications()` / `notify_expiring_badges()`.
 *
 * `expiresAt = null` signifie « n'expire jamais » (ex. `validity_months`
 * non défini sur la certification).
 */
export type ExpiryState = "active" | "expiring_soon" | "expired" | "never_expires";

export function computeExpiryState(
  expiresAt: string | null,
  now: Date = new Date(),
  daysAheadThreshold = 30,
): ExpiryState {
  if (expiresAt === null) return "never_expires";

  const expiry = new Date(expiresAt);
  if (expiry.getTime() < now.getTime()) return "expired";

  const thresholdMs = daysAheadThreshold * 24 * 60 * 60 * 1000;
  if (expiry.getTime() - now.getTime() <= thresholdMs) return "expiring_soon";

  return "active";
}
