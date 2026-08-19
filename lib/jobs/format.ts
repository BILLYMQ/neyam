import type { SalaryPeriod } from "@/types";

const PERIOD_SUFFIX: Record<SalaryPeriod, string> = {
  hourly: "h",
  daily: "j",
  weekly: "sem.",
  monthly: "mois",
  yearly: "an",
};

/** Formate une fourchette de salaire pour l'affichage public (fr-FR). Renvoie `null` si rien n'est renseigné. */
export function formatSalaryRange(
  min: number | null,
  max: number | null,
  period: SalaryPeriod,
  currency: string,
): string | null {
  if (min === null && max === null) return null;
  const fmt = (n: number) => n.toLocaleString("fr-FR");
  const periodLabel = PERIOD_SUFFIX[period];
  if (min !== null && max !== null && min !== max) {
    return `${fmt(min)} – ${fmt(max)} ${currency}/${periodLabel}`;
  }
  const value = min ?? max;
  return value !== null ? `${fmt(value)} ${currency}/${periodLabel}` : null;
}

/** Formate une taille de fichier en octets/Ko/Mo pour l'affichage (§2). */
export function formatFileSize(bytes: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}
