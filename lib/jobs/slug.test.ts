import { describe, expect, it } from "vitest";
import { generateCompanySlug } from "./slug";

describe("generateCompanySlug", () => {
  it("met en minuscules et remplace les espaces par des tirets", () => {
    const slug = generateCompanySlug("Ma Belle Entreprise");
    expect(slug).toMatch(/^ma-belle-entreprise-[a-z0-9]{6}$/);
  });

  it("retire les accents français", () => {
    const slug = generateCompanySlug("Réparation Électrique Général");
    expect(slug.startsWith("reparation-electrique-general-")).toBe(true);
  });

  it("retombe sur 'entreprise' quand le nom ne contient aucun caractère alphanumérique", () => {
    const slug = generateCompanySlug("!!! ???");
    expect(slug.startsWith("entreprise-")).toBe(true);
  });

  it("ajoute toujours un suffixe aléatoire de 6 caractères pour l'unicité", () => {
    const first = generateCompanySlug("NEYAM SARL");
    const second = generateCompanySlug("NEYAM SARL");
    expect(first).not.toBe(second);
  });

  it("ne laisse pas de tiret en début ou fin de slug", () => {
    const slug = generateCompanySlug("  -Entreprise-  ");
    const base = slug.replace(/-[a-z0-9]{6}$/, "");
    expect(base.startsWith("-")).toBe(false);
    expect(base.endsWith("-")).toBe(false);
  });
});
