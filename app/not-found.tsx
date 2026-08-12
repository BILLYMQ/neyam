import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-50 px-4 text-center">
      <Link href="/" aria-label="Accueil NEYAM">
        <Logo size={48} />
      </Link>
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Erreur 404</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Cette page n&apos;existe pas</h1>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          La page que vous cherchez a peut-être été déplacée ou n&apos;a jamais existé.
        </p>
      </div>
      <ButtonLink href="/">Retour à l&apos;accueil</ButtonLink>
    </div>
  );
}
