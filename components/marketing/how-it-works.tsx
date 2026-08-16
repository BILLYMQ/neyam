import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/marketing/section-heading";

const CLIENT_STEPS = [
  { title: "Décrivez votre besoin", description: "Expliquez le service recherché, votre ville et vos disponibilités." },
  { title: "NEYAM trouve le professionnel adapté", description: "Nous vous proposons des profils vérifiés, correspondant à votre demande." },
  { title: "Suivez la mission", description: "Échangez avec le professionnel, suivez sa position et payez en toute confiance." },
];

const WORKER_STEPS = [
  { title: "Créez votre profil", description: "Renseignez vos compétences, votre expérience et vos disponibilités." },
  { title: "Faites vérifier vos compétences", description: "Notre équipe valide votre identité et vos qualifications." },
  { title: "Recevez des opportunités", description: "Soyez visible auprès des particuliers et entreprises qui ont besoin de vous." },
];

function StepTrack({ eyebrow, steps }: { eyebrow: string; steps: { title: string; description: string }[] }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{eyebrow}</p>
      <div className="mt-6 space-y-6">
        {steps.map((step, index) => (
          <div key={step.title} className="flex gap-4">
            <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-neyam-navy text-sm font-semibold text-white">
              {index + 1}
            </div>
            <div>
              <h3 className="text-base font-semibold text-neyam-text">{step.title}</h3>
              <p className="mt-1 text-sm text-neyam-muted">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HowItWorks() {
  return (
    <section id="comment-ca-marche" className="scroll-mt-20 py-20">
      <Container>
        <SectionHeading
          eyebrow="Comment ça marche"
          title="Un parcours simple, que vous cherchiez un service ou une opportunité"
        />
        <div className="mt-12 grid gap-12 sm:grid-cols-2">
          <StepTrack eyebrow="Pour les clients" steps={CLIENT_STEPS} />
          <StepTrack eyebrow="Pour les travailleurs" steps={WORKER_STEPS} />
        </div>
      </Container>
    </section>
  );
}
