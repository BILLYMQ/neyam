import type { Metadata } from "next";
import Link from "next/link";
import { requireCompanyContext } from "@/lib/auth/company";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { InviteCandidateButton } from "@/components/company/invite-candidate-button";
import { AddToTalentListButton } from "@/components/company/add-to-talent-list-button";
import { SavedSearchesBar } from "@/components/company/saved-searches-bar";
import { CAMEROON_CITIES } from "@/lib/constants";
import type { CandidateSavedSearch, JobCandidateSearchResult, JobPost, TalentList } from "@/types";

export const metadata: Metadata = { title: "Rechercher des candidats" };

interface SearchParams {
  ville?: string;
  categorie?: string;
  experience?: string;
  certifie?: string;
  disponible?: string;
}

export default async function EntrepriseCandidatesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const ctx = await requireCompanyContext();
  const supabase = await createClient();

  const [{ data: candidates }, { data: categories }, { data: jobPosts }, { data: favorites }, { data: savedSearches }, { data: talentLists }] =
    await Promise.all([
      supabase.rpc("search_job_candidates", {
        p_category_id: params.categorie || null,
        p_city: params.ville || null,
        p_min_experience: params.experience ? Number(params.experience) : null,
        p_certified_only: params.certifie === "on",
        p_available_only: params.disponible === "on",
        p_limit: 30,
        p_offset: 0,
      }),
      supabase.from("service_categories").select("id, name").eq("is_active", true).order("name"),
      supabase.from("job_posts").select("id, title").eq("company_id", ctx.companyId).in("status", ["draft", "pending_review", "published", "paused"]),
      supabase.from("company_favorite_candidates").select("worker_id").eq("company_id", ctx.companyId),
      supabase.from("candidate_saved_searches").select("*").eq("company_id", ctx.companyId).order("created_at", { ascending: false }),
      supabase.from("talent_lists").select("*").eq("company_id", ctx.companyId).order("created_at", { ascending: false }),
    ]);

  const candidateList = (candidates ?? []) as JobCandidateSearchResult[];
  const jobPostList = (jobPosts ?? []) as Pick<JobPost, "id" | "title">[];
  const favoriteIds = new Set((favorites ?? []).map((f) => f.worker_id));
  const savedSearchList = (savedSearches ?? []) as CandidateSavedSearch[];
  const talentListList = (talentLists ?? []) as TalentList[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Rechercher des candidats</h1>
          <p className="mt-1 text-sm text-slate-500">
            Uniquement les professionnels ayant activé la visibilité recruteur dans leurs préférences.
            Documents d&apos;identité, coordonnées exactes et revenus ne sont jamais visibles ici.
          </p>
        </div>
        {talentListList.length > 0 && (
          <Link href="/entreprise/candidats/listes" className="text-sm font-medium text-brand-600 hover:underline">
            Mes listes ({talentListList.length})
          </Link>
        )}
      </div>

      <SavedSearchesBar companyId={ctx.companyId} savedSearches={savedSearchList} />

      <form method="get" className="grid gap-3 sm:grid-cols-5">
        <Select name="ville" defaultValue={params.ville ?? ""}>
          <option value="">Toutes les villes</option>
          {CAMEROON_CITIES.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </Select>
        <Select name="categorie" defaultValue={params.categorie ?? ""}>
          <option value="">Toutes les catégories</option>
          {(categories ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Input name="experience" type="number" min={0} placeholder="Expérience min. (années)" defaultValue={params.experience} />
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <Checkbox name="certifie" defaultChecked={params.certifie === "on"} />
          Certifié uniquement
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <Checkbox name="disponible" defaultChecked={params.disponible === "on"} />
          Disponible maintenant
        </label>
        <div className="sm:col-span-5">
          <Button type="submit" size="sm">
            Filtrer
          </Button>
        </div>
      </form>

      {candidateList.length === 0 ? (
        <EmptyState
          title="Aucun candidat ne correspond à votre recherche."
          description="Élargissez vos critères de recherche."
        />
      ) : (
        <div className="space-y-3">
          {candidateList.map((candidate) => (
            <Card key={candidate.worker_id}>
              <CardContent className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <Link
                    href={`/entreprise/candidats/${candidate.worker_id}`}
                    className="text-sm font-semibold text-slate-900 hover:text-brand-700"
                  >
                    {candidate.first_name} {candidate.last_name}
                  </Link>
                  {candidate.professional_title && (
                    <p className="text-sm text-slate-600">{candidate.professional_title}</p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {candidate.city && <Badge tone="slate">{candidate.city}</Badge>}
                    {candidate.matches_skill && <Badge tone="green">Compétence correspondante</Badge>}
                    {candidate.has_active_badge && <Badge tone="blue">Badge actif</Badge>}
                    {candidate.has_matching_certification && <Badge tone="blue">Certifié</Badge>}
                    {candidate.actively_looking && <Badge tone="green">Recherche active</Badge>}
                  </div>
                  {candidate.years_experience !== null && (
                    <p className="mt-1 text-xs text-slate-500">
                      {candidate.years_experience} an(s) d&apos;expérience
                      {candidate.avg_rating !== null && ` · ${candidate.avg_rating.toFixed(1)}/5`}
                    </p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <InviteCandidateButton
                    companyId={ctx.companyId}
                    workerId={candidate.worker_id}
                    jobPosts={jobPostList}
                    isFavorite={favoriteIds.has(candidate.worker_id)}
                  />
                  <AddToTalentListButton
                    companyId={ctx.companyId}
                    workerId={candidate.worker_id}
                    talentLists={talentListList}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
