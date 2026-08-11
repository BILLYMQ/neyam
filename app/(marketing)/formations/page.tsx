import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/marketing/page-hero";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Formations",
  description: "Les futures formations NEYA pour développer vos compétences.",
};

const UPCOMING = [
  { title: "Formations pratiques", description: "Des modules courts et concrets par métier." },
  { title: "Examens et évaluation", description: "Validez vos acquis avec des examens encadrés." },
  { title: "Certification NEYA", description: "Obtenez une certification reconnue sur votre profil." },
];

export default function FormationsPage() {
  return (
    <>
      <PageHero
        eyebrow="Formations"
        title="Développez vos compétences avec NEYA"
        description="Les formations, examens et certifications NEYA arrivent prochainement pour vous aider à progresser dans votre métier."
      />

      <section className="py-16">
        <Container>
          <div className="grid gap-6 sm:grid-cols-3">
            {UPCOMING.map((item) => (
              <Card key={item.title}>
                <CardContent>
                  <h2 className="text-base font-semibold text-slate-900">{item.title}</h2>
                  <p className="mt-2 text-sm text-slate-600">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              Le programme de formations NEYA sera annoncé dans une prochaine phase.
              Créez dès maintenant votre profil pour être informé en priorité.
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
