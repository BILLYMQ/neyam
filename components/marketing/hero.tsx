import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

const ROLE_ICONS: Record<string, React.ReactNode> = {
  wrench: (
    <path
      d="M14.7 6.3a4 4 0 00-5.4 4.7L4 16.3V20h3.7l5.3-5.3a4 4 0 004.7-5.4l-2.6 2.6-2-2 2.6-2.6z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  ),
  spray: (
    <path
      d="M9 3h2v3H9V3zM7 7h6l1 13H6L7 7zM4 10h1M4 13h1M4 16h1"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  ),
  book: (
    <path
      d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 15.5v-10zM4 15.5A2.5 2.5 0 006.5 18H20"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  ),
  bolt: (
    <path
      d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  ),
  chef: (
    <path
      d="M8 21h8M9 21v-6M15 21v-6M6 10a3 3 0 013-3 3 3 0 016 0 3 3 0 013 3v1a2 2 0 01-2 2H8a2 2 0 01-2-2v-1z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  ),
  laptop: (
    <path
      d="M4 5h16v10H4V5zM2 19h20M9 19l1-4h4l1 4"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  ),
};

const PROFILES = [
  { icon: "wrench", label: "Mécanicien", offset: "sm:mt-8" },
  { icon: "spray", label: "Agent de nettoyage", offset: "sm:mt-0" },
  { icon: "book", label: "Répétiteur", offset: "sm:mt-6" },
  { icon: "bolt", label: "Technicien", offset: "sm:mt-0" },
  { icon: "chef", label: "Cuisinier", offset: "sm:mt-10" },
  { icon: "laptop", label: "Professionnel digital", offset: "sm:mt-2" },
];

function ProfileCard({ icon, label, offset }: { icon: string; label: string; offset: string }) {
  return (
    <div
      className={`flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-3 backdrop-blur-sm ${offset}`}
    >
      <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-accent-500/15 text-accent-400">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          {ROLE_ICONS[icon]}
        </svg>
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-white">{label}</p>
        <p className="flex items-center gap-1 text-[11px] text-brand-200">
          <svg width="10" height="10" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0l-3.5-3.5a1 1 0 111.4-1.4l2.8 2.8 6.8-6.8a1 1 0 011.4 0z"
              clipRule="evenodd"
            />
          </svg>
          Vérifié NEYAM
        </p>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-neyam-navy">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(53,102,224,0.5), transparent 45%), radial-gradient(circle at 85% 10%, rgba(247,154,30,0.35), transparent 40%)",
        }}
        aria-hidden="true"
      />
      <Container className="relative py-20 sm:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="max-w-xl">
            <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-brand-100">
              Plateforme camerounaise d&apos;emploi et de services
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Votre talent mérite une opportunité.
            </h1>
            <p className="mt-5 text-lg text-brand-100">
              NEYAM connecte les professionnels, les particuliers et les entreprises avec des
              services fiables, des talents vérifiés et des opportunités réelles.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/inscription?role=worker" variant="secondary" size="lg">
                Je cherche une opportunité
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
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link
                href="#comment-ca-marche"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-200 hover:text-white"
              >
                Comment fonctionne NEYAM ?
                <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
              <Link
                href="/emplois"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-400 hover:text-accent-300"
              >
                Trouver un emploi
                <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </div>

          <div className="hidden gap-4 sm:grid sm:grid-cols-2 lg:grid">
            {PROFILES.map((profile) => (
              <ProfileCard key={profile.label} {...profile} />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
