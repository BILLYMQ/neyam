import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/marketing/page-hero";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Sécurité",
  description: "Comment NEYAM protège l'identité, les données et les échanges de sa communauté.",
};

const PILLARS = [
  {
    title: "Identité vérifiée",
    description:
      "Chaque professionnel soumet une pièce d'identité, examinée par l'équipe NEYAM avant validation de son profil.",
    icon: "M12 3l7 3v6c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6l7-3z",
  },
  {
    title: "Badge professionnel",
    description:
      "Un badge numérique vérifiable par QR Code atteste des compétences, formations et certifications d'un professionnel.",
    icon: "M9 12l2 2 4-4M12 3l8 4-8 4-8-4 8-4zM4 11l8 4 8-4M4 15l8 4 8-4",
  },
  {
    title: "Missions suivies",
    description:
      "Chaque mission est tracée du premier contact à la fin de l'intervention, avec un historique consultable.",
    icon: "M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11",
  },
  {
    title: "Évaluations",
    description:
      "Clients et professionnels s'évaluent mutuellement après chaque mission, pour une confiance construite dans la durée.",
    icon: "M12 17.3l-5.4 3.2 1.4-6-4.6-4 6-.5L12 4l2.6 5.9 6 .5-4.6 4 1.4 6z",
  },
  {
    title: "Paiements traçables",
    description:
      "Chaque paiement est enregistré et associé à une mission, avec un justificatif consultable à tout moment.",
    icon: "M3 10h18M6 15h2M3 6h18v12H3V6z",
  },
  {
    title: "Sécurité des données",
    description:
      "Les documents d'identité sont stockés dans un espace privé et ne sont jamais accessibles publiquement.",
    icon: "M12 3l7 4v5c0 5-3.4 8.7-7 10-3.6-1.3-7-5-7-10V7l7-4z",
  },
  {
    title: "Système de signalement",
    description:
      "Un litige peut être ouvert par le client ou le professionnel ; l'équipe NEYAM intervient pour l'examiner et le résoudre.",
    icon: "M12 9v4m0 4h.01M10.3 3.9L2.5 17a1.5 1.5 0 001.3 2.3h16.4a1.5 1.5 0 001.3-2.3L13.7 3.9a1.5 1.5 0 00-2.6 0z",
  },
  {
    title: "Assistance NEYAM",
    description:
      "Une équipe reste disponible pour accompagner les clients et professionnels en cas de question ou de difficulté.",
    icon: "M12 22s8-4 8-10V6l-8-3-8 3v6c0 6 8 10 8 10z",
  },
];

export default function SecuritePage() {
  return (
    <>
      <PageHero
        eyebrow="Sécurité"
        title="La confiance est au cœur de NEYAM"
        description="Identité vérifiée, missions suivies, paiements traçables : voici les mécanismes qui protègent notre communauté et garantissent des mises en relation fiables."
      />

      <section className="py-16">
        <Container>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((pillar) => (
              <div key={pillar.title} className="rounded-2xl border border-neyam-border bg-white p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d={pillar.icon} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <h2 className="mt-4 text-base font-semibold text-neyam-text">{pillar.title}</h2>
                <p className="mt-2 text-sm text-neyam-muted">{pillar.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 flex flex-col items-center gap-4 rounded-2xl bg-neyam-navy px-8 py-10 text-center text-white">
            <h2 className="text-xl font-bold">Un doute sur un profil ou une mission ?</h2>
            <p className="max-w-xl text-sm text-brand-100">
              Notre équipe est disponible pour examiner tout signalement et intervenir en cas de litige.
            </p>
            <ButtonLink href="/contact" variant="secondary">
              Contacter l&apos;assistance NEYAM
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
