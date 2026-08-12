import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-brand-950">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(53,102,224,0.5), transparent 45%), radial-gradient(circle at 85% 10%, rgba(247,154,30,0.35), transparent 40%)",
        }}
        aria-hidden="true"
      />
      <Container className="relative py-20 sm:py-28">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-brand-100">
            Plateforme camerounaise d&apos;emploi et de services
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Une compétence peut devenir une opportunité.
          </h1>
          <p className="mt-5 text-lg text-brand-100">
            NEYAM connecte les talents, professionnels, particuliers et entreprises pour
            créer des opportunités de travail et faciliter l&apos;accès à des services
            fiables.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/inscription?role=worker" variant="secondary" size="lg">
              Je cherche du travail
            </ButtonLink>
            <ButtonLink
              href="/inscription?role=client"
              variant="outline"
              size="lg"
              className="border-white/30 bg-white/5 text-white hover:bg-white/10"
            >
              J&apos;ai besoin d&apos;un professionnel
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
