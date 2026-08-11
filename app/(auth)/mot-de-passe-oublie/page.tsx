import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Mot de passe oublié",
};

export default function MotDePasseOubliePage() {
  return (
    <Card className="w-full max-w-md">
      <CardContent>
        <h1 className="text-xl font-semibold text-slate-900">Mot de passe oublié</h1>
        <p className="mt-1 text-sm text-slate-500">
          Indiquez votre adresse email pour recevoir un lien de réinitialisation.
        </p>

        <div className="mt-6">
          <ForgotPasswordForm />
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          <Link href="/connexion" className="font-medium text-brand-600 hover:text-brand-700">
            ← Retour à la connexion
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
