import { describe, expect, it } from "vitest";
import { computeExpiryState } from "./expiry";

describe("computeExpiryState", () => {
  const now = new Date("2026-08-13T00:00:00Z");

  it("n'expire jamais si expiresAt est null", () => {
    expect(computeExpiryState(null, now)).toBe("never_expires");
  });

  it("est actif si l'expiration est lointaine", () => {
    expect(computeExpiryState("2027-08-13T00:00:00Z", now)).toBe("active");
  });

  it("est bientôt expiré dans la fenêtre par défaut de 30 jours", () => {
    expect(computeExpiryState("2026-09-01T00:00:00Z", now)).toBe("expiring_soon");
  });

  it("respecte un seuil personnalisé", () => {
    expect(computeExpiryState("2026-08-20T00:00:00Z", now, 5)).toBe("active");
    expect(computeExpiryState("2026-08-16T00:00:00Z", now, 5)).toBe("expiring_soon");
  });

  it("est expiré si la date est passée", () => {
    expect(computeExpiryState("2026-08-01T00:00:00Z", now)).toBe("expired");
  });

  it("gère la limite exacte du jour d'expiration", () => {
    expect(computeExpiryState(now.toISOString(), now)).toBe("expiring_soon");
  });
});
