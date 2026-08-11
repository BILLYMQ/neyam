import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
}

export function PageHero({ eyebrow, title, description, children }: PageHeroProps) {
  return (
    <section className="border-b border-slate-200 bg-brand-950 py-16 text-white sm:py-20">
      <Container>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-200">{eyebrow}</p>
        <h1 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        {description && <p className="mt-4 max-w-2xl text-brand-100">{description}</p>}
        {children}
      </Container>
    </section>
  );
}
