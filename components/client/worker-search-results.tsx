import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { PresenceBadge, VerificationStatusBadge } from "@/components/ui/status-badge";
import { FavoriteToggleButton } from "@/components/client/favorite-toggle-button";
import { getInitials } from "@/lib/utils";
import type { WorkerSearchResult } from "@/types";

export function WorkerSearchResults({
  results,
  favoriteWorkerIds = new Set(),
}: {
  results: WorkerSearchResult[];
  favoriteWorkerIds?: Set<string>;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {results.map((worker) => (
        <div key={worker.worker_id} className="relative">
          <FavoriteToggleButton
            workerId={worker.worker_id}
            initialFavorite={favoriteWorkerIds.has(worker.worker_id)}
            className="absolute right-3 top-3 z-10"
          />
          <Link href={`/client/professionnels/${worker.worker_id}`}>
            <Card className="transition-shadow hover:shadow-md">
              <CardContent>
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                    {getInitials(worker.first_name, worker.last_name)}
                  </div>
                  <div className="min-w-0 flex-1 pr-8">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {worker.first_name} {worker.last_name}
                      </p>
                      <VerificationStatusBadge status={worker.verification_status} />
                      {worker.has_active_badge && (
                        <span title="Badge NEYAM actif" className="text-brand-600">
                          🛡️
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {worker.professional_title || worker.primary_skill_name || "Professionnel NEYAM"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {worker.city || "Ville non renseignée"}
                      {worker.district ? `, ${worker.district}` : ""}
                      {worker.distance_km !== null && ` · ${Math.round(worker.distance_km)} km`}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <PresenceBadge status={worker.presence_status} />
                      {worker.review_count > 0 ? (
                        <span className="text-xs text-amber-600">
                          ★ {(worker.avg_rating ?? 0).toFixed(1)} ({worker.review_count})
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Pas encore d&apos;avis</span>
                      )}
                      {worker.years_experience !== null && (
                        <span className="text-xs text-slate-500">
                          {worker.years_experience} an(s) d&apos;expérience
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      ))}
    </div>
  );
}
