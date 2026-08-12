import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Réinitialiser le mot de passe",
};

export default function ReinitialiserMotDePassePage() {
  return (
    <Card className="w-full max-w-md">
      <CardContent>
        <h1 className="text-xl font-semibold text-slate-900">Nouveau mot de passe</h1>
        <p className="mt-1 text-sm text-slate-500">
          Choisissez un nouveau mot de passe pour votre compte NEYAM.
        </p>

        <div className="mt-6">
          <ResetPasswordForm />
        </div>
      </CardContent>
    </Card>
  );
}
