"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { cn } from "@/lib/utils";
import type { PublicSignupRole } from "@/types";

const ROLE_CARDS: {
  role: PublicSignupRole;
  title: string;
  description: string;
}[] = [
  {
    role: "worker",
    title: "Je cherche du travail",
    description:
      "Créez votre profil professionnel, déclarez vos compétences et soyez vérifié par NEYAM.",
  },
  {
    role: "client",
    title: "Je recherche des professionnels",
    description:
      "Créez un compte particulier ou entreprise pour trouver des professionnels de confiance.",
  },
];

export function SignUpFlow({ initialRole }: { initialRole?: PublicSignupRole }) {
  const [role, setRole] = useState<PublicSignupRole | null>(initialRole ?? null);

  if (!role) {
    return (
      <div className="grid w-full max-w-3xl gap-5 sm:grid-cols-2">
        {ROLE_CARDS.map((card) => (
          <button
            key={card.role}
            type="button"
            onClick={() => setRole(card.role)}
            className={cn(
              "text-left rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all",
              "hover:border-brand-400 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
            )}
          >
            <h2 className="text-lg font-semibold text-slate-900">{card.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{card.description}</p>
            <span className="mt-4 inline-block text-sm font-medium text-brand-600">
              Continuer →
            </span>
          </button>
        ))}
      </div>
    );
  }

  const card = ROLE_CARDS.find((c) => c.role === role)!;

  return (
    <Card className="w-full max-w-md">
      <CardContent>
        <Button variant="ghost" size="sm" className="mb-4 -ml-2" onClick={() => setRole(null)}>
          ← Changer de type de compte
        </Button>
        <h1 className="text-xl font-semibold text-slate-900">{card.title}</h1>
        <p className="mt-1 text-sm text-slate-500">{card.description}</p>
        <div className="mt-6">
          <SignUpForm role={role} />
        </div>
      </CardContent>
    </Card>
  );
}
