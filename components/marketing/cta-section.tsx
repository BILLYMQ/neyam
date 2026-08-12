import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";

export function CtaSection() {
  return (
    <section className="bg-accent-500 py-16">
      <Container className="flex flex-col items-center gap-6 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
          Prêt à faire de votre compétence une opportunité ?
        </h2>
        <p className="max-w-xl text-brand-950/80">
          Rejoignez NEYAM dès aujourd&apos;hui, que vous cherchiez du travail ou un
          professionnel de confiance.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/inscription?role=worker" variant="primary" size="lg">
            Je cherche du travail
          </ButtonLink>
          <ButtonLink
            href="/inscription?role=client"
            variant="outline"
            size="lg"
            className="border-brand-950/20 bg-white text-brand-950 hover:bg-white/80"
          >
            J&apos;ai besoin d&apos;un professionnel
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
