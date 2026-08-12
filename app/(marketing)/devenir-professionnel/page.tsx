import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/marketing/page-hero";
import { ButtonLink } from "@/components/ui/button";
import { CtaSection } from "@/components/marketing/cta-section";

export const metadata: Metadata = {
  title: "Devenir professionnel",
  description: "Comment fonctionne NEYAM pour les travailleurs et professionnels.",
};

const STEPS = [
  {
    title: "Créez votre compte",
    description: "Inscrivez-vous gratuitement en tant que travailleur en quelques minutes.",
  },
  {
    title: "Complétez votre profil",
    description:
      "Renseignez vos informations personnelles, votre titre professionnel et votre expérience.",
  },
  {
    title: "Ajoutez vos compétences",
    description: "Déclarez vos compétences, votre niveau et choisissez votre compétence principale.",
  },
  {
    title: "Envoyez vos documents",
    description: "Téléversez votre pièce d'identité et votre CV pour la vérification.",
  },
  {
    title: "Soumettez votre candidature",
    description: "Une fois votre profil complet, soumettez-le à l'équipe NEYAM pour validation.",
  },
  {
    title: "Devenez visible",
    description: "Après validation, votre profil est vérifié et vous pourrez recevoir des missions.",
  },
];

export default function DevenirProfessionnelPage() {
  return (
    <>
      <PageHero
        eyebrow="Devenir professionnel"
        title="Transformez votre compétence en opportunité"
        description="NEYAM vous accompagne pour créer un profil professionnel solide, vérifié et visible auprès de particuliers et d'entreprises."
      >
        <div className="mt-6">
          <ButtonLink href="/inscription?role=worker" variant="secondary" size="lg">
            Créer mon profil professionnel
          </ButtonLink>
        </div>
      </PageHero>

      <section className="py-16">
        <Container>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((step, index) => (
              <div key={step.title} className="rounded-2xl border border-slate-200 p-6">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
                  {index + 1}
                </div>
                <h2 className="mt-4 text-base font-semibold text-slate-900">{step.title}</h2>
                <p className="mt-2 text-sm text-slate-600">{step.description}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <CtaSection />
    </>
  );
}
