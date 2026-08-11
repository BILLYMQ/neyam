import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/marketing/section-heading";

const STEPS = [
  {
    title: "Créez votre profil",
    description:
      "Renseignez vos informations, vos compétences et votre expérience professionnelle.",
  },
  {
    title: "Faites-vous vérifier",
    description:
      "Notre équipe examine votre dossier et valide votre identité pour garantir la confiance.",
  },
  {
    title: "Soyez visible",
    description:
      "Une fois vérifié, votre profil devient accessible aux particuliers et entreprises.",
  },
  {
    title: "Développez votre activité",
    description:
      "Recevez des opportunités, suivez des formations et faites évoluer votre carrière.",
  },
];

export function HowItWorks() {
  return (
    <section className="py-20">
      <Container>
        <SectionHeading
          eyebrow="Comment ça marche"
          title="Un parcours simple, du profil à l'opportunité"
        />
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <div key={step.title} className="relative">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
                {index + 1}
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{step.description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
