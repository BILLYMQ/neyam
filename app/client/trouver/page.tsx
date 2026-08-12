import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button, ButtonLink } from "@/components/ui/button";
import { WorkersMapView } from "@/components/client/workers-map-view";
import { SaveSearchButton } from "@/components/client/save-search-button";
import { SavedSearchChip } from "@/components/client/saved-search-chip";
import { CAMEROON_CITIES } from "@/lib/constants";
import type { SavedSearch, ServiceCategory, Skill, WorkerSearchResult } from "@/types";

export const metadata: Metadata = { title: "Trouver un professionnel" };

const PAGE_SIZE = 12;

interface SearchParams {
  q?: string;
  categorie?: string;
  competence?: string;
  ville?: string;
  quartier?: string;
  disponible?: string;
  tri?: string;
  page?: string;
}

export default async function ClientTrouverPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const profile = await requireRole("client", "/client/trouver");
  const params = await searchParams;
  const supabase = await createClient();

  const [{ data: categories }, { data: skills }, { data: favorites }, { data: savedSearches }] = await Promise.all([
    supabase.from("service_categories").select("*").eq("is_active", true).order("name"),
    supabase.from("skills").select("*").eq("is_active", true).order("name"),
    supabase.from("client_favorite_workers").select("worker_id").eq("client_id", profile.id),
    supabase
      .from("saved_searches")
      .select("*")
      .eq("profile_id", profile.id)
      .order("created_at", { ascending: false }),
  ]);

  const favoriteWorkerIds = new Set((favorites ?? []).map((f) => f.worker_id));

  const page = Math.max(1, Number(params.page) || 1);
  const offset = (page - 1) * PAGE_SIZE;

  const { data: results, error } = await supabase.rpc("search_workers", {
    p_category_id: params.categorie || null,
    p_skill_id: params.competence || null,
    p_city: params.ville || null,
    p_district: params.quartier || null,
    p_available_only: params.disponible === "on",
    p_sort: params.tri || "pertinence",
    p_limit: PAGE_SIZE,
    p_offset: offset,
  });

  let workers = (results ?? []) as WorkerSearchResult[];
  const totalCount = workers[0]?.total_count ?? 0;
  const hasNextPage = offset + workers.length < totalCount;

  const keyword = params.q?.trim().toLowerCase();
  if (keyword) {
    workers = workers.filter((worker) =>
      [worker.first_name, worker.last_name, worker.professional_title, worker.primary_skill_name]
        .filter(Boolean)
        .some((field) => field!.toLowerCase().includes(keyword)),
    );
  }

  function pageHref(targetPage: number) {
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.categorie) sp.set("categorie", params.categorie);
    if (params.competence) sp.set("competence", params.competence);
    if (params.ville) sp.set("ville", params.ville);
    if (params.quartier) sp.set("quartier", params.quartier);
    if (params.disponible) sp.set("disponible", params.disponible);
    if (params.tri) sp.set("tri", params.tri);
    sp.set("page", String(targetPage));
    return `/client/trouver?${sp.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Trouver un professionnel</h1>
        <p className="mt-1 text-sm text-slate-500">
          Recherchez parmi les professionnels vérifiés par NEYAM.
        </p>
      </div>

      {((savedSearches ?? []) as SavedSearch[]).length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500">Recherches enregistrées :</span>
          {((savedSearches ?? []) as SavedSearch[]).map((search) => {
            const sp = new URLSearchParams(search.query as Record<string, string>);
            return (
              <SavedSearchChip
                key={search.id}
                id={search.id}
                name={search.name}
                href={`/client/trouver?${sp.toString()}`}
              />
            );
          })}
        </div>
      )}

      <Card>
        <CardContent>
          <form method="GET" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:col-span-4">
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Mot-clé</label>
              <Input name="q" defaultValue={params.q ?? ""} placeholder="Nom, métier, compétence…" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Catégorie</label>
              <Select name="categorie" defaultValue={params.categorie ?? ""}>
                <option value="">Toutes</option>
                {((categories ?? []) as ServiceCategory[]).map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Compétence</label>
              <Select name="competence" defaultValue={params.competence ?? ""}>
                <option value="">Toutes</option>
                {((skills ?? []) as Skill[]).map((skill) => (
                  <option key={skill.id} value={skill.id}>
                    {skill.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Ville</label>
              <Select name="ville" defaultValue={params.ville ?? ""}>
                <option value="">Toutes</option>
                {CAMEROON_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Quartier</label>
              <Input name="quartier" defaultValue={params.quartier ?? ""} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Trier par</label>
              <Select name="tri" defaultValue={params.tri ?? "pertinence"}>
                <option value="pertinence">Pertinence</option>
                <option value="note">Meilleures notes</option>
                <option value="distance">Distance</option>
                <option value="experience">Expérience</option>
                <option value="anciennete">Ancienneté</option>
              </Select>
            </div>
            <label className="flex items-center gap-2.5 self-end pb-2.5 text-sm text-slate-700">
              <Checkbox name="disponible" defaultChecked={params.disponible === "on"} />
              Disponible uniquement
            </label>
            <div className="self-end">
              <Button type="submit">Rechercher</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {error ? (
        <EmptyState title="La recherche a échoué. Réessayez." />
      ) : workers.length === 0 ? (
        <EmptyState
          title="Aucun professionnel ne correspond à ces critères."
          description="Essayez d'élargir votre recherche, ou faites directement une demande de service."
        />
      ) : (
        <>
          <WorkersMapView results={workers} favoriteWorkerIds={favoriteWorkerIds} />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <p className="text-xs text-slate-500">
                {totalCount} professionnel(s) trouvé(s)
              </p>
              <SaveSearchButton query={params as Record<string, string>} />
            </div>
            <div className="flex gap-2">
              {page > 1 && (
                <ButtonLink href={pageHref(page - 1)} variant="outline" size="sm">
                  Précédent
                </ButtonLink>
              )}
              {hasNextPage && (
                <ButtonLink href={pageHref(page + 1)} variant="outline" size="sm">
                  Suivant
                </ButtonLink>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
