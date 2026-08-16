import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/marketing/section-heading";
import { CategoryIcon } from "@/components/marketing/category-icon";
import type { ServiceCategory } from "@/types";

export async function CategoriesGrid() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("service_categories")
    .select("*")
    .eq("is_active", true)
    .order("name");

  const categories = (data ?? []) as ServiceCategory[];

  return (
    <section className="bg-neyam-surface py-20">
      <Container>
        <SectionHeading
          eyebrow="Catégories"
          title="Des besoins pour tous les foyers et toutes les entreprises"
          description="Ménage, plomberie, électricité, événementiel, numérique... trouvez le bon professionnel pour chaque besoin."
        />
        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <div
              key={category.id}
              className="rounded-2xl border border-neyam-border bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                <CategoryIcon slug={category.slug} />
              </span>
              <p className="mt-3 text-sm font-semibold text-neyam-text">{category.name}</p>
              {category.description && (
                <p className="mt-1 line-clamp-2 text-xs text-neyam-muted">{category.description}</p>
              )}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
