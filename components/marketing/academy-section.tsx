import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/marketing/section-heading";

const PILLARS = [
  {
    title: "Formations",
    description: "Des modules pratiques, en présentiel, en ligne ou hybrides, conçus par métier.",
    icon: "M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 15.5v-10zM4 15.5A2.5 2.5 0 006.5 18H20",
  },
  {
    title: "Examens",
    description: "Des évaluations théoriques et pratiques pour valider un niveau de compétence réel.",
    icon: "M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11",
  },
  {
    title: "Certifications",
    description: "Une certification NEYAM reconnue, associée à un numéro vérifiable en ligne.",
    icon: "M12 3l7 3v6c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6l7-3z",
  },
  {
    title: "Badge professionnel",
    description: "Un badge numérique — et bientôt une carte physique — pour valoriser votre parcours.",
    icon: "M9 12l2 2 4-4M12 3l8 4-8 4-8-4 8-4zM4 11l8 4 8-4M4 15l8 4 8-4",
  },
];

export function AcademySection() {
  return (
    <section className="bg-neyam-surface py-20">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="NEYAM Academy"
            title="Développez vos compétences avec NEYAM Academy"
            description="Un parcours complet, de la formation à la certification, pour progresser dans votre métier et gagner la confiance des clients."
          />
          <ButtonLink href="/formations" variant="primary" className="flex-none">
            Découvrir les formations
          </ButtonLink>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => (
            <div key={pillar.title} className="rounded-2xl border border-neyam-border bg-white p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-500/10 text-accent-600">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d={pillar.icon} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <h3 className="mt-4 text-base font-semibold text-neyam-text">{pillar.title}</h3>
              <p className="mt-2 text-sm text-neyam-muted">{pillar.description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
