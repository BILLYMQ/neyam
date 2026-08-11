import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { MissionStatusBadge } from "@/components/ui/status-badge";
import { formatDate } from "@/lib/utils";
import type { Mission, ServiceRequest } from "@/types";

export const metadata: Metadata = { title: "Missions" };

interface MissionWithRequest extends Mission {
  request: ServiceRequest;
}

export default async function ClientMissionsPage() {
  const profile = await requireRole("client", "/client/missions");
  const supabase = await createClient();

  const { data } = await supabase
    .from("missions")
    .select("*, request:service_requests!inner(*)")
    .eq("request.client_id", profile.id)
    .order("assigned_at", { ascending: false });

  const missions = (data ?? []) as unknown as MissionWithRequest[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Missions</h1>
        <p className="mt-1 text-sm text-slate-500">
          Suivi des missions liées à vos demandes.
        </p>
      </div>

      {missions.length === 0 ? (
        <EmptyState title="Aucune mission pour le moment." />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {missions.map((mission) => (
              <Link
                key={mission.id}
                href={`/client/demandes/${mission.request_id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{mission.request?.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Affectée le {formatDate(mission.assigned_at)}
                  </p>
                </div>
                <MissionStatusBadge status={mission.status} />
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
