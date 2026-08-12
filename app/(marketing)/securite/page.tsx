import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/marketing/page-hero";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Sécurité",
  description: "Comment NEYAM protège l'identité, les données et les échanges de sa communauté.",
};

const PILLARS = [
  {
    title: "Identité vérifiée",
    description:
      "Chaque professionnel doit soumettre une pièce d'identité, examinée par l'équipe NEYAM avant validation.",
  },
  {
    title: "Travailleurs validés",
    description:
      "Un profil n'est visible et actif qu'après vérification complète par un administrateur NEYAM.",
  },
  {
    title: "Système de signalement",
    description:
      "Un mécanisme de signalement des incidents sera disponible pour protéger clients et professionnels.",
  },
  {
    title: "Sécurité des données",
    description:
      "Les documents d'identité sont stockés dans un espace privé et ne sont jamais accessibles publiquement.",
  },
  {
    title: "Badge professionnel",
    description:
      "Un badge professionnel avec QR Code sera délivré aux travailleurs vérifiés dans une prochaine phase.",
  },
];

export default function SecuritePage() {
  return (
    <>
      <PageHero
        eyebrow="Sécurité"
        title="La confiance est au cœur de NEYAM"
        description="Nous mettons en place plusieurs mécanismes pour protéger notre communauté et garantir des mises en relation fiables."
      />

      <section className="py-16">
        <Container>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((pillar) => (
              <Card key={pillar.title}>
                <CardContent>
                  <h2 className="text-base font-semibold text-slate-900">{pillar.title}</h2>
                  <p className="mt-2 text-sm text-slate-600">{pillar.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
