/**
 * Calcul de commission NEYAM — miroir TypeScript pur de la fonction SQL
 * `public.calculate_commission()` (supabase/migrations/20260812090006_phase3_functions.sql).
 *
 * Ce module ne fait AUCUN calcul autoritaire : la source de vérité reste la
 * fonction Postgres, appelée côté serveur lors de `record_payment()`. Cette
 * version pure sert uniquement à des prévisualisations UI (ex. simulateur de
 * devis) et doit reproduire exactement la même arithmétique entière pour ne
 * jamais afficher un montant différent de celui qui sera réellement facturé.
 *
 * Règle absolue : aucun nombre flottant pour manipuler des FCFA. Tous les
 * montants sont des entiers ; les taux sont exprimés en points de base
 * (1500 = 15,00 %) pour rester eux aussi entiers.
 */

export type CommissionRule =
  | { type: "percentage"; percentageBps: number }
  | { type: "fixed"; fixedAmount: number };

export interface CommissionResult {
  neyaFee: number;
  workerAmount: number;
}

function assertValidAmount(amount: number): void {
  if (!Number.isInteger(amount) || amount < 0) {
    throw new Error("Montant invalide pour le calcul de la commission.");
  }
}

export function calculateCommission(
  amount: number,
  rule: CommissionRule,
): CommissionResult {
  assertValidAmount(amount);

  let fee: number;
  if (rule.type === "percentage") {
    if (!Number.isInteger(rule.percentageBps) || rule.percentageBps < 0) {
      throw new Error("Taux de commission invalide.");
    }
    fee = Math.round((amount * rule.percentageBps) / 10000);
  } else {
    if (!Number.isInteger(rule.fixedAmount) || rule.fixedAmount < 0) {
      throw new Error("Montant de commission fixe invalide.");
    }
    fee = Math.min(rule.fixedAmount, amount);
  }

  fee = Math.max(0, Math.min(fee, amount));

  return { neyaFee: fee, workerAmount: amount - fee };
}

export function formatXaf(amount: number): string {
  // Regroupement manuel par milliers avec espace normale : `toLocaleString`
  // insère une espace fine insécable (U+202F) selon la version d'ICU de
  // Node, ce qui casse tout affichage ou test qui compare une chaîne exacte.
  const grouped = Math.trunc(Math.abs(amount))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${amount < 0 ? "-" : ""}${grouped} FCFA`;
}
