import { describe, expect, it } from "vitest";
import { filtersToQueryString } from "./query-string";

describe("filtersToQueryString", () => {
  it("renvoie une chaîne vide pour un objet vide", () => {
    expect(filtersToQueryString({})).toBe("");
  });

  it("sérialise les valeurs renseignées", () => {
    expect(filtersToQueryString({ ville: "Douala", experience: 3 })).toBe("ville=Douala&experience=3");
  });

  it("ignore les valeurs vides, nulles ou fausses", () => {
    expect(filtersToQueryString({ ville: "", categorie: null, certifie: false, experience: 0 })).toBe("");
  });

  it("convertit les valeurs numériques en chaînes", () => {
    const qs = filtersToQueryString({ minimumSalary: 150000 });
    expect(qs).toBe("minimumSalary=150000");
  });

  it("préserve l'ordre d'insertion des clés", () => {
    expect(filtersToQueryString({ b: "2", a: "1" })).toBe("b=2&a=1");
  });
});
