import { Card, CardContent } from "@/components/ui/card";
import { PresenceBadge, VerificationStatusBadge } from "@/components/ui/status-badge";
import { AssignWorkerButton } from "@/components/admin/assign-worker-button";
import { getInitials } from "@/lib/utils";
import type { WorkerSearchResult } from "@/types";

export function MatchingResults({
  requestId,
  results,
}: {
  requestId: string;
  results: WorkerSearchResult[];
}) {
  if (results.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        Aucun professionnel vérifié ne correspond à cette demande pour le moment.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {results.map((worker, index) => (
        <Card key={worker.worker_id}>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                {getInitials(worker.first_name, worker.last_name)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    #{index + 1} {worker.first_name} {worker.last_name}
                  </p>
                  <VerificationStatusBadge status={worker.verification_status} />
                </div>
                <p className="mt-0.5 text-sm text-slate-600">
                  {worker.professional_title || worker.primary_skill_name || "Professionnel NEYAM"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {worker.city || "Ville non renseignée"}
                  {worker.distance_km !== null && ` · ${Math.round(worker.distance_km)} km`} · score{" "}
                  {Math.round(worker.score)}
                </p>
                <div className="mt-2">
                  <PresenceBadge status={worker.presence_status} />
                </div>
              </div>
            </div>
            <AssignWorkerButton requestId={requestId} workerId={worker.worker_id} label="Affecter ce professionnel" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
