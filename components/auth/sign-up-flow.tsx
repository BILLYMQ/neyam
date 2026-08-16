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
  icon: string;
}[] = [
  {
    role: "worker",
    title: "Je cherche des opportunités",
    description:
      "Créez votre profil professionnel, déclarez vos compétences et soyez vérifié par NEYAM.",
    icon: "M12 3l7 3v6c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6l7-3z",
  },
  {
    role: "client",
    title: "Je recherche un professionnel",
    description:
      "Créez un compte particulier ou entreprise pour trouver des professionnels de confiance.",
    icon: "M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3",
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
              "text-left rounded-2xl border border-neyam-border bg-white p-6 shadow-sm transition-all",
              "hover:border-brand-400 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
            )}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d={card.icon} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">{card.title}</h2>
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
