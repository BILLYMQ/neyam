import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/marketing/page-hero";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Entreprises",
  description: "NEYAM accompagne les entreprises dans la recherche de professionnels vérifiés.",
};

const BENEFITS = [
  {
    title: "Talents vérifiés",
    description: "Accédez à des professionnels dont l'identité et les compétences ont été validées.",
  },
  {
    title: "Besoins ponctuels ou réguliers",
    description: "Trouvez des prestataires pour des missions ponctuelles ou des collaborations durables.",
  },
  {
    title: "Gain de temps",
    description: "Un seul endroit pour identifier des professionnels dans de nombreux corps de métier.",
  },
];

export default function EntreprisesPage() {
  return (
    <>
      <PageHero
        eyebrow="Entreprises"
        title="Trouvez des professionnels fiables pour votre activité"
        description="NEYAM aide les entreprises camerounaises à identifier des talents vérifiés pour répondre à leurs besoins opérationnels."
      >
        <div className="mt-6">
          <ButtonLink href="/contact" variant="secondary" size="lg">
            Contacter l&apos;équipe NEYAM
          </ButtonLink>
        </div>
      </PageHero>

      <section className="py-16">
        <Container>
          <div className="grid gap-6 sm:grid-cols-3">
            {BENEFITS.map((benefit) => (
              <Card key={benefit.title}>
                <CardContent>
                  <h2 className="text-base font-semibold text-slate-900">{benefit.title}</h2>
                  <p className="mt-2 text-sm text-slate-600">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              La recherche de professionnels et la gestion de missions pour les entreprises
              seront disponibles dans une prochaine phase de NEYAM.
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
