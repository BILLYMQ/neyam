import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";

const POINTS = [
  "Professionnels vérifiés par notre équipe",
  "Missions suivies du premier contact au paiement",
  "Une plateforme pensée pour la confiance",
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="relative hidden w-[38%] flex-none flex-col justify-between overflow-hidden bg-neyam-navy p-10 text-white lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 15%, rgba(53,102,224,0.5), transparent 45%), radial-gradient(circle at 85% 85%, rgba(247,154,30,0.3), transparent 40%)",
          }}
          aria-hidden="true"
        />
        <Link href="/" aria-label="Accueil NEYAM" className="relative">
          <Logo theme="dark" size={32} />
        </Link>
        <div className="relative">
          <h2 className="text-2xl font-bold leading-snug">
            Votre talent mérite une opportunité.
          </h2>
          <ul className="mt-8 space-y-4">
            {POINTS.map((point) => (
              <li key={point} className="flex items-start gap-3 text-sm text-brand-100">
                <svg className="mt-0.5 h-4 w-4 flex-none text-accent-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0l-3.5-3.5a1 1 0 111.4-1.4l2.8 2.8 6.8-6.8a1 1 0 011.4 0z"
                    clipRule="evenodd"
                  />
                </svg>
                {point}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-brand-300">© {new Date().getFullYear()} NEYAM</p>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col bg-neyam-surface">
        <header className="border-b border-neyam-border bg-white lg:hidden">
          <div className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 sm:px-6">
            <Link href="/" aria-label="Accueil NEYAM">
              <Logo size={32} />
            </Link>
          </div>
        </header>
        <main className="flex flex-1 items-center justify-center px-4 py-12">{children}</main>
      </div>
    </div>
  );
}
