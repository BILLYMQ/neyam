import { describe, expect, it } from "vitest";
import { formatFileSize, formatSalaryRange } from "./format";

// Node/ICU insère une espace fine insécable (U+202F) comme séparateur de
// milliers pour le format fr-FR, pas une espace normale.
const NBSP = " ";

describe("formatSalaryRange", () => {
  it("renvoie null quand aucun salaire n'est renseigné", () => {
    expect(formatSalaryRange(null, null, "monthly", "XAF")).toBeNull();
  });

  it("formate une fourchette min/max", () => {
    expect(formatSalaryRange(150000, 250000, "monthly", "XAF")).toBe(
      `150${NBSP}000 – 250${NBSP}000 XAF/mois`,
    );
  });

  it("formate une seule valeur quand min et max sont identiques", () => {
    expect(formatSalaryRange(200000, 200000, "monthly", "XAF")).toBe(`200${NBSP}000 XAF/mois`);
  });

  it("formate quand seul le minimum est renseigné", () => {
    expect(formatSalaryRange(150000, null, "monthly", "XAF")).toBe(`150${NBSP}000 XAF/mois`);
  });

  it("formate quand seul le maximum est renseigné", () => {
    expect(formatSalaryRange(null, 250000, "monthly", "XAF")).toBe(`250${NBSP}000 XAF/mois`);
  });

  it("utilise le bon suffixe pour chaque période", () => {
    expect(formatSalaryRange(5000, null, "daily", "XAF")).toBe(`5${NBSP}000 XAF/j`);
    expect(formatSalaryRange(2000, null, "hourly", "XAF")).toBe(`2${NBSP}000 XAF/h`);
    expect(formatSalaryRange(50000, null, "weekly", "XAF")).toBe(`50${NBSP}000 XAF/sem.`);
    expect(formatSalaryRange(3000000, null, "yearly", "XAF")).toBe(`3${NBSP}000${NBSP}000 XAF/an`);
  });
});

describe("formatFileSize", () => {
  it("renvoie une chaîne vide pour null ou zéro", () => {
    expect(formatFileSize(null)).toBe("");
    expect(formatFileSize(0)).toBe("");
  });

  it("affiche les octets en dessous de 1024", () => {
    expect(formatFileSize(512)).toBe("512 o");
  });

  it("affiche les kilo-octets arrondis en dessous de 1 Mo", () => {
    expect(formatFileSize(2048)).toBe("2 Ko");
    expect(formatFileSize(10 * 1024)).toBe("10 Ko");
  });

  it("affiche les méga-octets avec une décimale au-delà de 1 Mo", () => {
    expect(formatFileSize(1.5 * 1024 * 1024)).toBe("1.5 Mo");
    expect(formatFileSize(10 * 1024 * 1024)).toBe("10.0 Mo");
  });
});
