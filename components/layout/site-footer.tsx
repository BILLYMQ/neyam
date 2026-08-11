import Link from "next/link";
import { Container } from "@/components/ui/container";
import { APP_DESCRIPTION, APP_NAME } from "@/lib/constants";

const COLUMNS = [
  {
    title: "Plateforme",
    links: [
      { href: "/services", label: "Services" },
      { href: "/devenir-professionnel", label: "Devenir professionnel" },
      { href: "/entreprises", label: "Entreprises" },
      { href: "/formations", label: "Formations" },
    ],
  },
  {
    title: "Confiance",
    links: [
      { href: "/securite", label: "Sécurité" },
      { href: "/a-propos", label: "À propos" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Compte",
    links: [
      { href: "/connexion", label: "Connexion" },
      { href: "/inscription", label: "Créer un compte" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-brand-950 text-slate-300">
      <Container className="py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 font-bold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm">
                N
              </span>
              <span className="text-lg tracking-tight">{APP_NAME}</span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-slate-400">{APP_DESCRIPTION}</p>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="text-sm font-semibold text-white">{column.title}</p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-slate-400 hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {APP_NAME}. Tous droits réservés.</p>
          <p>Cameroun</p>
        </div>
      </Container>
    </footer>
  );
}
