/**
 * Sérialise un objet de filtres (issu de `candidate_saved_searches.filters`,
 * jsonb) en query string pour reconstruire l'URL `/entreprise/candidats?...`
 * d'une recherche sauvegardée (§24). Ignore les valeurs vides/falsy.
 */
export function filtersToQueryString(filters: Record<string, unknown>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, String(value));
  }
  return params.toString();
}
