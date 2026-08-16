import { Hero } from "@/components/marketing/hero";
import { TrustBar } from "@/components/marketing/trust-bar";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { CategoriesGrid } from "@/components/marketing/categories-grid";
import { WhyNeya } from "@/components/marketing/why-neya";
import { VerifiedWorkers } from "@/components/marketing/verified-workers";
import { AcademySection } from "@/components/marketing/academy-section";
import { TeaserSection } from "@/components/marketing/teaser-section";
import { CtaSection } from "@/components/marketing/cta-section";

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustBar />
      <HowItWorks />
      <CategoriesGrid />
      <VerifiedWorkers />
      <WhyNeya />
      <AcademySection />
      <TeaserSection
        eyebrow="Entreprises"
        title="Trouvez des professionnels fiables pour votre activité"
        description="NEYAM accompagne aussi les entreprises dans la recherche de talents vérifiés pour leurs besoins ponctuels ou réguliers."
        href="/entreprises"
        cta="NEYAM pour les entreprises"
        tone="dark"
      />
      <TeaserSection
        eyebrow="Sécurité"
        title="Vos données et vos documents sont protégés"
        description="Identité vérifiée, documents privés, système de signalement : la sécurité est au cœur de NEYAM."
        href="/securite"
        cta="En savoir plus sur la sécurité"
      />
      <CtaSection />
    </>
  );
}
