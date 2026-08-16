import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Connexion",
};

export default async function ConnexionPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; erreur?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <Card className="w-full max-w-md">
      <CardContent>
        <h1 className="text-xl font-semibold text-slate-900">Bienvenue sur NEYAM</h1>
        <p className="mt-1 text-sm text-slate-500">
          Accédez à votre espace professionnel ou client.
        </p>

        <div className="mt-6">
          <SignInForm next={next} />
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          Pas encore de compte ?{" "}
          <Link href="/inscription" className="font-medium text-brand-600 hover:text-brand-700">
            Créer un compte
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
