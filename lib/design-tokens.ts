/**
 * Design System NEYAM — jetons de référence.
 *
 * Source de vérité pour les couleurs de marque (dupliquées en CSS dans
 * `app/globals.css` sous forme de variables `--color-brand-*` /
 * `--color-accent-*`, utilisées par Tailwind). Ce fichier existe pour les
 * contextes où une valeur hexadécimale JavaScript est nécessaire — les
 * graphiques SVG des statistiques (section 9) notamment, qui ne peuvent
 * pas lire les classes Tailwind.
 *
 * Toute nouvelle page doit utiliser les composants de `components/ui/*`
 * (Button, Card, Field, Badge, Alert, EmptyState...) plutôt que de
 * recréer des styles ad hoc — c'est cela, appliquer le Design System.
 */

export const BRAND_COLORS = {
  50: "#eef4ff",
  100: "#dce8ff",
  200: "#b8d0ff",
  300: "#8bb0ff",
  400: "#5c8bfa",
  500: "#3566e0",
  600: "#244cba",
  700: "#1c3b93",
  800: "#16306f",
  900: "#173568",
  950: "#0f2a5c",
} as const;

export const ACCENT_COLORS = {
  400: "#ffc35c",
  500: "#f5a623",
  600: "#d98c0f",
} as const;

/**
 * Tokens sémantiques — identiques aux variables CSS `--neyam-*` de
 * `app/globals.css` (source de vérité côté Tailwind : classes
 * `bg-neyam-surface`, `text-neyam-muted`, etc.). Ce miroir JS sert aux
 * contextes qui ne peuvent pas lire les classes Tailwind (SVG, canvas).
 */
export const SEMANTIC_COLORS = {
  navy: BRAND_COLORS[950],
  gold: ACCENT_COLORS[500],
  background: "#ffffff",
  surface: "#f8fafc",
  border: "#e2e8f0",
  text: "#0f172a",
  muted: "#64748b",
  success: "#0d9488",
  warning: "#d97706",
  danger: "#dc2626",
} as const;

/**
 * Palette qualitative pour les graphiques (catégories, séries multiples).
 * Ordre fixe, jamais cyclé — validée par le script dataviz
 * (bande de luminosité, séparation CVD, plancher vision normale : tout PASS ;
 * seul le contraste de ACCENT_COLORS[600] est en WARN, atténué par des
 * étiquettes de valeur toujours visibles sur les graphiques admin).
 */
export const CHART_PALETTE = [
  BRAND_COLORS[600],
  "#0d9488",
  ACCENT_COLORS[600],
  "#7c3aed",
  "#dc2626",
  BRAND_COLORS[400],
] as const;

/** Échelle d'espacement officielle (multiples de 4px), alignée sur Tailwind. */
export const SPACING_SCALE = [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80] as const;

/** Échelle typographique officielle (taille en rem, cohérente avec les classes Tailwind utilisées dans components/ui). */
export const TYPE_SCALE = {
  xs: "0.75rem",
  sm: "0.875rem",
  base: "1rem",
  lg: "1.125rem",
  xl: "1.25rem",
  "2xl": "1.5rem",
  "3xl": "1.875rem",
} as const;
