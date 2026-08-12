import type { Metadata } from "next";
import Link from "next/link";
import { SignUpFlow } from "@/components/auth/sign-up-flow";
import { PUBLIC_SIGNUP_ROLES, type PublicSignupRole } from "@/types";

export const metadata: Metadata = {
  title: "Inscription",
};

function parseRole(value?: string): PublicSignupRole | undefined {
  return PUBLIC_SIGNUP_ROLES.find((role) => role === value);
}

export default async function InscriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;

  return (
    <div className="flex w-full flex-col items-center">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Créer un compte NEYAM</h1>
        <p className="mt-2 text-sm text-slate-500">
          Choisissez le type de compte qui correspond à votre besoin.
        </p>
      </div>

      <SignUpFlow initialRole={parseRole(role)} />

      <p className="mt-8 text-center text-sm text-slate-600">
        Déjà un compte ?{" "}
        <Link href="/connexion" className="font-medium text-brand-600 hover:text-brand-700">
          Se connecter
        </Link>
      </p>
    </div>
  );
}
