import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/marketing/page-hero";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { JobPostCard } from "@/components/jobs/job-post-card";
import { CAMEROON_CITIES, EMPLOYMENT_TYPE_LABELS } from "@/lib/constants";
import { EMPLOYMENT_TYPES } from "@/lib/validations/jobs";
import type { Company, EmploymentType, JobPost, ServiceCategory } from "@/types";

export const metadata: Metadata = {
  title: "Emplois",
  description: "Découvrez les offres d'emploi publiées par des entreprises vérifiées sur NEYAM.",
};

interface JobPostWithCompany extends JobPost {
  company: Pick<Company, "name" | "city">;
  category: Pick<ServiceCategory, "name"> | null;
}

interface SearchParams {
  ville?: string;
  type?: string;
  q?: string;
  categorie?: string;
}

export default async function EmploisPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("job_posts")
    .select("*, company:companies(name, city), category:service_categories(name)")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (params.ville) query = query.eq("city", params.ville);
  if (params.type) query = query.eq("employment_type", params.type as EmploymentType);
  if (params.categorie) query = query.eq("category_id", params.categorie);
  if (params.q) query = query.ilike("title", `%${params.q}%`);

  const [{ data }, { data: categories }] = await Promise.all([
    query,
    supabase.from("service_categories").select("id, name").eq("is_active", true).order("name"),
  ]);

  const jobs = (data ?? []) as unknown as JobPostWithCompany[];

  return (
    <>
      <PageHero
        eyebrow="NEYAM Emploi"
        title="Trouvez votre prochaine opportunité"
        description="Des offres d'emploi publiées par des entreprises vérifiées par NEYAM, au Cameroun."
      />

      <section className="py-12">
        <Container>
          <form className="mb-8 grid gap-3 sm:grid-cols-4" method="get">
            <Input name="q" placeholder="Titre du poste" defaultValue={params.q} />
            <Select name="ville" defaultValue={params.ville ?? ""}>
              <option value="">Toutes les villes</option>
              {CAMEROON_CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </Select>
            <Select name="type" defaultValue={params.type ?? ""}>
              <option value="">Tous les contrats</option>
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {EMPLOYMENT_TYPE_LABELS[type]}
                </option>
              ))}
            </Select>
            <Select name="categorie" defaultValue={params.categorie ?? ""}>
              <option value="">Toutes les catégories</option>
              {(categories ?? []).map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
            <div className="sm:col-span-4">
              <Button type="submit" size="sm">
                Filtrer
              </Button>
            </div>
          </form>

          {jobs.length === 0 ? (
            <EmptyState
              title="Aucune offre ne correspond à votre recherche."
              description="Élargissez vos critères ou revenez bientôt : de nouvelles offres sont publiées régulièrement."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {jobs.map((job) => (
                <JobPostCard
                  key={job.id}
                  href={`/emplois/${job.slug}`}
                  title={job.title}
                  companyName={job.company?.name ?? "Entreprise NEYAM"}
                  city={job.city}
                  employmentType={job.employment_type}
                  workplaceType={job.workplace_type}
                  salaryMin={job.salary_min}
                  salaryMax={job.salary_max}
                  salaryPeriod={job.salary_period}
                  currency={job.currency}
                />
              ))}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
