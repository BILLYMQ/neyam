import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { AccountStatusBadge, MissionStatusBadge } from "@/components/ui/status-badge";
import { CategoryIcon } from "@/components/marketing/category-icon";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";
import type { Mission, ServiceCategory, ServiceRequest } from "@/types";

export const metadata: Metadata = { title: "Tableau de bord" };

interface MissionWithRequest extends Mission {
  request: ServiceRequest;
}

const QUICK_CATEGORY_SLUGS = ["nettoyage", "automobile", "plomberie", "electricite", "education", "cuisine"];

export default async function ClientDashboardPage() {
  const profile = await requireRole("client", "/client");
  const supabase = await createClient();

  const [
    { data: invoices },
    { count: activeRequestsCount },
    { count: favoritesCount },
    { data: upcomingMissions },
    { data: categories },
  ] = await Promise.all([
    supabase.from("invoices").select("total, status").eq("client_id", profile.id).eq("status", "paid"),
    supabase
      .from("service_requests")
      .select("id", { count: "exact", head: true })
      .eq("client_id", profile.id)
      .in("status", ["submitted", "reviewing", "matched"]),
    supabase
      .from("client_favorite_workers")
      .select("worker_id", { count: "exact", head: true })
      .eq("client_id", profile.id),
    supabase
      .from("missions")
      .select("*, request:service_requests!inner(*)")
      .eq("request.client_id", profile.id)
      .in("status", ["assigned", "accepted", "on_the_way", "arrived", "working"])
      .order("assigned_at", { ascending: true })
      .limit(5),
    supabase.from("service_categories").select("*").in("slug", QUICK_CATEGORY_SLUGS),
  ]);

  const totalSpent = ((invoices ?? []) as { total: number }[]).reduce((sum, inv) => sum + inv.total, 0);
  const missions = (upcomingMissions ?? []) as unknown as MissionWithRequest[];
  const quickCategories = QUICK_CATEGORY_SLUGS.map((slug) =>
    ((categories ?? []) as ServiceCategory[]).find((c) => c.slug === slug),
  ).filter((c): c is ServiceCategory => Boolean(c));

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-neyam-navy px-6 py-8 text-white sm:px-8">
        <h1 className="text-xl font-bold sm:text-2xl">De quoi avez-vous besoin aujourd&apos;hui ?</h1>
        <p className="mt-1 text-sm text-brand-100">
          Bonjour {profile.first_name || ""}, trouvez un professionnel vérifié en quelques secondes.
        </p>
        <form action="/client/trouver" method="GET" className="mt-5 flex max-w-xl">
          <input
            type="text"
            name="q"
            placeholder="Rechercher un mécanicien, plombier, répétiteur…"
            className="w-full rounded-l-lg border-0 px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-accent-400"
          />
          <button
            type="submit"
            className="flex-none rounded-r-lg bg-accent-500 px-4 py-2.5 text-sm font-semibold text-brand-950 hover:bg-accent-600"
          >
            Rechercher
          </button>
        </form>
        {quickCategories.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {quickCategories.map((category) => (
              <Link
                key={category.id}
                href={`/client/trouver?categorie=${category.id}`}
                className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10"
              >
                <CategoryIcon slug={category.slug} className="h-3.5 w-3.5" />
                {category.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <AccountStatusBadge status={profile.account_status} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/client/paiements">
          <Card className="h-full transition-shadow hover:shadow-md">
            <CardContent>
              <p className="text-xs font-medium text-slate-500">Total dépensé</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">{formatXaf(totalSpent)}</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/client/demandes">
          <Card className="h-full transition-shadow hover:shadow-md">
            <CardContent>
              <p className="text-xs font-medium text-slate-500">Demandes en cours</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">{activeRequestsCount ?? 0}</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/client/favoris">
          <Card className="h-full transition-shadow hover:shadow-md">
            <CardContent>
              <p className="text-xs font-medium text-slate-500">Professionnels favoris</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">{favoritesCount ?? 0}</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/client/missions">
          <Card className="h-full transition-shadow hover:shadow-md">
            <CardContent>
              <p className="text-xs font-medium text-slate-500">Missions à venir</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">{missions.length}</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardContent>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Missions à venir</h2>
                <Link href="/client/calendrier" className="text-xs font-medium text-brand-600 hover:underline">
                  Voir le calendrier
                </Link>
              </div>
              {missions.length === 0 ? (
                <p className="text-sm text-slate-500">Aucune mission à venir pour le moment.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {missions.map((mission) => (
                    <Link
                      key={mission.id}
                      href={`/client/demandes/${mission.request_id}`}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 hover:opacity-80"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">{mission.request?.title}</p>
                        <p className="text-xs text-slate-500">
                          {mission.request?.city || "Ville non renseignée"} · {formatDate(mission.assigned_at)}
                        </p>
                      </div>
                      <MissionStatusBadge status={mission.status} />
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Démarrer</h2>
            <div className="mt-3 space-y-2 text-sm">
              <Link href="/client/demander" className="block font-medium text-brand-600 hover:underline">
                Faire une nouvelle demande de service
              </Link>
              <Link href="/client/trouver" className="block font-medium text-brand-600 hover:underline">
                Rechercher un professionnel
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
