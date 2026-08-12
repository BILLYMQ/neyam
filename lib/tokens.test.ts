import { describe, expect, it } from "vitest";
import { isValidVerificationToken } from "./tokens";

describe("isValidVerificationToken", () => {
  it("accepte un token hexadécimal de 64 caractères", () => {
    expect(isValidVerificationToken("a".repeat(64))).toBe(true);
  });

  it("rejette un token trop court", () => {
    expect(isValidVerificationToken("a".repeat(63))).toBe(false);
  });

  it("rejette un token trop long", () => {
    expect(isValidVerificationToken("a".repeat(65))).toBe(false);
  });

  it("rejette les caractères non hexadécimaux", () => {
    expect(isValidVerificationToken("g".repeat(64))).toBe(false);
  });

  it("rejette une chaîne vide", () => {
    expect(isValidVerificationToken("")).toBe(false);
  });

  it("rejette un UUID (jamais l'ID SQL de la ligne)", () => {
    expect(isValidVerificationToken("123e4567-e89b-12d3-a456-426614174000")).toBe(false);
  });

  it("rejette les majuscules (le serveur encode toujours en minuscules)", () => {
    expect(isValidVerificationToken("A".repeat(64))).toBe(false);
  });
});
