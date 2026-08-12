import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { VerificationStatusBadge } from "@/components/ui/status-badge";
import { FavoriteToggleButton } from "@/components/client/favorite-toggle-button";
import { getInitials } from "@/lib/utils";
import type { Profile, Worker, WorkerVerificationStatus } from "@/types";

export const metadata: Metadata = { title: "Mes favoris" };

interface FavoriteRow {
  worker_id: string;
  worker: (Worker & { profile: Profile }) | null;
}

export default async function ClientFavoritesPage() {
  const profile = await requireRole("client", "/client/favoris");
  const supabase = await createClient();

  const { data } = await supabase
    .from("client_favorite_workers")
    .select("worker_id, worker:workers(*, profile:profiles!workers_profile_id_fkey(*))")
    .eq("client_id", profile.id)
    .order("created_at", { ascending: false });

  const favorites = (data ?? []) as unknown as FavoriteRow[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Mes favoris</h1>
        <p className="mt-1 text-sm text-slate-500">
          Retrouvez rapidement les professionnels que vous avez enregistrés.
        </p>
      </div>

      {favorites.length === 0 ? (
        <EmptyState
          title="Aucun professionnel favori pour le moment."
          description="Ajoutez des favoris depuis la page « Trouver un professionnel »."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {favorites.map(
            (favorite) =>
              favorite.worker && (
                <div key={favorite.worker_id} className="relative">
                  <FavoriteToggleButton
                    workerId={favorite.worker_id}
                    initialFavorite
                    className="absolute right-3 top-3 z-10"
                  />
                  <Link href={`/client/professionnels/${favorite.worker_id}`}>
                    <Card className="transition-shadow hover:shadow-md">
                      <CardContent>
                        <div className="flex items-center gap-3 pr-8">
                          <div className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                            {getInitials(favorite.worker.profile.first_name, favorite.worker.profile.last_name)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="truncate text-sm font-semibold text-slate-900">
                                {favorite.worker.profile.first_name} {favorite.worker.profile.last_name}
                              </p>
                              <VerificationStatusBadge
                                status={favorite.worker.verification_status as WorkerVerificationStatus}
                              />
                            </div>
                            <p className="mt-0.5 truncate text-sm text-slate-600">
                              {favorite.worker.professional_title || "Professionnel NEYAM"}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </div>
              ),
          )}
        </div>
      )}
    </div>
  );
}
