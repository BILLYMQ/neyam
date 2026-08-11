import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/marketing/section-heading";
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
    <section className="bg-slate-50 py-20">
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
              className="rounded-xl border border-slate-200 bg-white px-4 py-5 text-center shadow-sm transition-shadow hover:shadow-md"
            >
              <p className="text-sm font-medium text-slate-800">{category.name}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
