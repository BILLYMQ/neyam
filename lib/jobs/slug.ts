/** Génère un slug d'entreprise lisible à partir d'un nom, avec un suffixe aléatoire pour l'unicité. */
export function generateCompanySlug(name: string): string {
  const base = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "entreprise"}-${Math.random().toString(36).slice(2, 8)}`;
}
