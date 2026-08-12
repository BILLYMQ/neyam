import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";

const POINTS = [
  "Vérification de l'identité par notre équipe",
  "Documents et CV examinés avant validation",
  "Compétences déclarées et niveaux d'expérience",
  "Statut de vérification visible sur chaque profil",
];

export function VerifiedWorkers() {
  return (
    <section className="bg-brand-900 py-20 text-white">
      <Container className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-200">
            Professionnels vérifiés
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Chaque professionnel NEYAM passe par un contrôle avant d&apos;être visible
          </h2>
          <p className="mt-4 text-brand-100">
            Nous prenons la vérification au sérieux : aucun profil n&apos;est actif tant que
            l&apos;administration n&apos;a pas validé son identité et ses documents.
          </p>
          <div className="mt-6">
            <ButtonLink href="/devenir-professionnel" variant="secondary">
              Devenir professionnel vérifié
            </ButtonLink>
          </div>
        </div>
        <ul className="space-y-4">
          {POINTS.map((point) => (
            <li key={point} className="flex items-start gap-3 rounded-xl bg-white/5 p-4">
              <svg
                className="mt-0.5 h-5 w-5 flex-none text-accent-400"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0l-3.5-3.5a1 1 0 111.4-1.4l2.8 2.8 6.8-6.8a1 1 0 011.4 0z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="text-sm text-brand-50">{point}</span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
