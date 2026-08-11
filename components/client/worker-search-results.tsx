import { Card, CardContent } from "@/components/ui/card";
import { PresenceBadge, VerificationStatusBadge } from "@/components/ui/status-badge";
import { getInitials } from "@/lib/utils";
import type { WorkerSearchResult } from "@/types";

export function WorkerSearchResults({ results }: { results: WorkerSearchResult[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {results.map((worker) => (
        <Card key={worker.worker_id}>
          <CardContent>
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                {getInitials(worker.first_name, worker.last_name)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {worker.first_name} {worker.last_name}
                  </p>
                  <VerificationStatusBadge status={worker.verification_status} />
                </div>
                <p className="mt-0.5 text-sm text-slate-600">
                  {worker.professional_title || worker.primary_skill_name || "Professionnel NEYA"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {worker.city || "Ville non renseignée"}
                  {worker.district ? `, ${worker.district}` : ""}
                  {worker.distance_km !== null && ` · ${Math.round(worker.distance_km)} km`}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <PresenceBadge status={worker.presence_status} />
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
      ))}
    </div>
  );
}
