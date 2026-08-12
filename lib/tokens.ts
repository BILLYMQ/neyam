/**
 * Validation du format des tokens de vérification publique (certificats,
 * badges). Les tokens eux-mêmes sont générés côté serveur par
 * `public.generate_verification_token()` (pgcrypto, 32 octets aléatoires
 * encodés en hexadécimal — jamais en JavaScript, jamais l'ID SQL de la
 * ligne). Cette fonction sert uniquement à rejeter tôt un format invalide
 * dans les routes `/verifier/...` avant d'interroger la base.
 */
const VERIFICATION_TOKEN_PATTERN = /^[0-9a-f]{64}$/;

export function isValidVerificationToken(token: string): boolean {
  return VERIFICATION_TOKEN_PATTERN.test(token);
}
