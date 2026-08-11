import { describe, expect, it } from "vitest";
import { calculateCommission, formatXaf } from "./commission";

describe("calculateCommission", () => {
  it("calcule la commission de référence 20000 FCFA / 15%", () => {
    const result = calculateCommission(20000, { type: "percentage", percentageBps: 1500 });
    expect(result.neyaFee).toBe(3000);
    expect(result.workerAmount).toBe(17000);
    expect(result.neyaFee + result.workerAmount).toBe(20000);
  });

  it("applique une commission fixe", () => {
    const result = calculateCommission(20000, { type: "fixed", fixedAmount: 2500 });
    expect(result.neyaFee).toBe(2500);
    expect(result.workerAmount).toBe(17500);
  });

  it("plafonne une commission fixe supérieure au montant", () => {
    const result = calculateCommission(1000, { type: "fixed", fixedAmount: 2500 });
    expect(result.neyaFee).toBe(1000);
    expect(result.workerAmount).toBe(0);
  });

  it("gère une commission à 0%", () => {
    const result = calculateCommission(15000, { type: "percentage", percentageBps: 0 });
    expect(result.neyaFee).toBe(0);
    expect(result.workerAmount).toBe(15000);
  });

  it("gère une commission à 100%", () => {
    const result = calculateCommission(15000, { type: "percentage", percentageBps: 10000 });
    expect(result.neyaFee).toBe(15000);
    expect(result.workerAmount).toBe(0);
  });

  it("arrondit à l'entier le plus proche (arrondi commercial)", () => {
    // 10001 * 15% = 1500.15 -> arrondi à 1500
    expect(calculateCommission(10001, { type: "percentage", percentageBps: 1500 }).neyaFee).toBe(1500);
    // 10003 * 15% = 1500.45 -> arrondi à 1500
    expect(calculateCommission(10003, { type: "percentage", percentageBps: 1500 }).neyaFee).toBe(1500);
    // 10007 * 15% = 1501.05 -> arrondi à 1501
    expect(calculateCommission(10007, { type: "percentage", percentageBps: 1500 }).neyaFee).toBe(1501);
    // .5 pile -> arrondi au supérieur (comme round() Postgres pour les numeric positifs)
    expect(calculateCommission(10, { type: "percentage", percentageBps: 5000 }).neyaFee).toBe(5);
    expect(calculateCommission(1, { type: "percentage", percentageBps: 5000 }).neyaFee).toBe(1);
  });

  it("ne renvoie jamais de nombre flottant", () => {
    const result = calculateCommission(9999, { type: "percentage", percentageBps: 1333 });
    expect(Number.isInteger(result.neyaFee)).toBe(true);
    expect(Number.isInteger(result.workerAmount)).toBe(true);
  });

  it("la somme des deux parts est toujours égale au montant total (aucune perte de FCFA)", () => {
    const amounts = [1, 7, 999, 12345, 999999, 1000000];
    const bpsValues = [0, 1, 1500, 3333, 5000, 9999, 10000];
    for (const amount of amounts) {
      for (const bps of bpsValues) {
        const result = calculateCommission(amount, { type: "percentage", percentageBps: bps });
        expect(result.neyaFee + result.workerAmount).toBe(amount);
      }
    }
  });

  it("rejette un montant négatif", () => {
    expect(() => calculateCommission(-1, { type: "percentage", percentageBps: 1500 })).toThrow();
  });

  it("rejette un montant non entier (flottant)", () => {
    expect(() => calculateCommission(1000.5, { type: "percentage", percentageBps: 1500 })).toThrow();
  });

  it("rejette un taux de commission négatif", () => {
    expect(() => calculateCommission(1000, { type: "percentage", percentageBps: -100 })).toThrow();
  });

  it("rejette un montant fixe négatif", () => {
    expect(() => calculateCommission(1000, { type: "fixed", fixedAmount: -1 })).toThrow();
  });

  it("accepte un montant de 0", () => {
    const result = calculateCommission(0, { type: "percentage", percentageBps: 1500 });
    expect(result.neyaFee).toBe(0);
    expect(result.workerAmount).toBe(0);
  });
});

describe("formatXaf", () => {
  it("formate un montant en FCFA avec séparateur de milliers", () => {
    expect(formatXaf(20000)).toBe("20 000 FCFA");
  });

  it("formate zéro", () => {
    expect(formatXaf(0)).toBe("0 FCFA");
  });
});
