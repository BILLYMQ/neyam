import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/marketing/section-heading";

const REASONS = [
  {
    title: "Confiance",
    description: "Identité vérifiée et profils validés par notre équipe avant mise en relation.",
  },
  {
    title: "Opportunités réelles",
    description: "Un accès direct à des particuliers et entreprises qui recherchent vos compétences.",
  },
  {
    title: "Professionnalisme",
    description: "Des profils complets, des compétences déclarées et un accompagnement continu.",
  },
  {
    title: "Sécurité",
    description: "Documents privés protégés et système de signalement en cas de problème.",
  },
];

export function WhyNeya() {
  return (
    <section className="py-20">
      <Container>
        <SectionHeading eyebrow="Pourquoi NEYAM" title="Une plateforme pensée pour la confiance" />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {REASONS.map((reason) => (
            <div key={reason.title} className="rounded-2xl border border-slate-200 p-6">
              <h3 className="text-base font-semibold text-slate-900">{reason.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{reason.description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
