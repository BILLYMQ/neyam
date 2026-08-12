import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/marketing/page-hero";
import { CtaSection } from "@/components/marketing/cta-section";
import type { ServiceCategory } from "@/types";

export const metadata: Metadata = {
  title: "Services",
  description: "Découvrez les grandes catégories de services proposées sur NEYAM.",
};

export default async function ServicesPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("service_categories")
    .select("*")
    .eq("is_active", true)
    .order("name");

  const categories = (data ?? []) as ServiceCategory[];

  return (
    <>
      <PageHero
        eyebrow="Services"
        title="Un professionnel pour chaque besoin"
        description="NEYAM rassemble des travailleurs et professionnels vérifiés dans de nombreux domaines, pour les particuliers comme pour les entreprises."
      />
      <section className="py-16">
        <Container>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <div
                key={category.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h2 className="text-base font-semibold text-slate-900">{category.name}</h2>
                {category.description && (
                  <p className="mt-2 text-sm text-slate-600">{category.description}</p>
                )}
              </div>
            ))}
          </div>
        </Container>
      </section>
      <CtaSection />
    </>
  );
}
