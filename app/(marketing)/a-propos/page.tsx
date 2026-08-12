import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/marketing/page-hero";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "À propos",
  description: "Le projet NEYAM : connecter les talents et les opportunités au Cameroun.",
};

export default function AProposPage() {
  return (
    <>
      <PageHero eyebrow="À propos" title={`${APP_NAME} — ${APP_TAGLINE}`} />

      <section className="py-16">
        <Container className="max-w-3xl space-y-6 text-slate-700">
          <p>
            {APP_NAME} est une plateforme camerounaise de mise en relation entre travailleurs,
            professionnels, particuliers et entreprises. Notre objectif est de faciliter
            l&apos;accès à des opportunités de travail et à des services fiables, partout au
            Cameroun.
          </p>
          <p>
            Nous croyons que chaque compétence mérite une opportunité. C&apos;est pourquoi
            {` ${APP_NAME} `}
            permet aux travailleurs de créer un profil professionnel, de déclarer leurs
            compétences, d&apos;être vérifiés par notre équipe, puis d&apos;être visibles auprès
            de particuliers et d&apos;entreprises à la recherche de services de confiance.
          </p>
          <p>
            La plateforme évolue progressivement : formations, certifications, badges
            professionnels, missions et paiements sécurisés viendront enrichir {APP_NAME} dans
            les prochaines phases.
          </p>
        </Container>
      </section>
    </>
  );
}
