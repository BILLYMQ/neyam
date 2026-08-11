import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TeaserSectionProps {
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  cta: string;
  tone?: "light" | "dark";
}

export function TeaserSection({
  eyebrow,
  title,
  description,
  href,
  cta,
  tone = "light",
}: TeaserSectionProps) {
  const dark = tone === "dark";
  return (
    <section className={cn("py-20", dark ? "bg-slate-900 text-white" : "bg-white")}>
      <Container className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xl">
          <p
            className={cn(
              "text-sm font-semibold uppercase tracking-wide",
              dark ? "text-accent-400" : "text-brand-600",
            )}
          >
            {eyebrow}
          </p>
          <h2 className={cn("mt-2 text-2xl font-bold tracking-tight sm:text-3xl", dark ? "text-white" : "text-slate-900")}>
            {title}
          </h2>
          <p className={cn("mt-3 text-base", dark ? "text-slate-300" : "text-slate-600")}>
            {description}
          </p>
        </div>
        <ButtonLink href={href} variant={dark ? "secondary" : "primary"} size="lg">
          {cta}
        </ButtonLink>
      </Container>
    </section>
  );
}
