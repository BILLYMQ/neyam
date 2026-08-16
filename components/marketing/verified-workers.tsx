import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

const POINTS = [
  "Identité vérifiée par l'équipe NEYAM",
  "Compétences déclarées et évaluées",
  "Formation NEYAM Academy suivie",
  "Certification et badge professionnel délivrés",
  "Historique de missions et note visibles",
];

export function VerifiedWorkers() {
  return (
    <section className="bg-neyam-navy py-20 text-white">
      <Container className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-200">
            Professionnel NEYAM
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Un badge qui garantit un niveau de confiance, pas juste une inscription
          </h2>
          <p className="mt-4 text-brand-100">
            Aucun profil n&apos;est actif tant que l&apos;administration n&apos;a pas validé son
            identité et ses documents. Le badge professionnel NEYAM résume en un coup d&apos;œil
            ce qui a été vérifié.
          </p>
          <ul className="mt-6 space-y-3">
            {POINTS.map((point) => (
              <li key={point} className="flex items-start gap-3">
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
          <div className="mt-6">
            <ButtonLink href="/devenir-professionnel" variant="secondary">
              Devenir professionnel vérifié
            </ButtonLink>
          </div>
        </div>

        <div className="mx-auto w-full max-w-sm rounded-2xl border border-white/10 bg-gradient-to-br from-brand-800 to-brand-950 p-6 shadow-xl">
          <div className="flex items-center justify-between">
            <Logo theme="dark" size={22} />
            <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
              Actif
            </span>
          </div>
          <div className="mt-6 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-lg font-semibold">
              AM
            </div>
            <div>
              <p className="text-lg font-semibold">Aïcha M.</p>
              <p className="text-sm text-brand-200">Électricienne — Douala</p>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-brand-300">Numéro NEYAM</p>
              <p className="font-medium">NEYAM-2547</p>
            </div>
            <div>
              <p className="text-brand-300">Note</p>
              <p className="font-medium">4.9 / 5 · 63 missions</p>
            </div>
          </div>
          <p className="mt-4 text-[11px] text-brand-300">Exemple illustratif</p>
        </div>
      </Container>
    </section>
  );
}
