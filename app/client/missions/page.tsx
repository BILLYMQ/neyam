import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { EmptyState } from "@/components/ui/empty-state";
import { MissionCard } from "@/components/missions/mission-card";
import type { Mission, Profile, ServiceRequest, Worker } from "@/types";

export const metadata: Metadata = { title: "Missions" };

interface MissionWithRequest extends Mission {
  request: ServiceRequest;
  worker: (Worker & { profile: Profile }) | null;
}

export default async function ClientMissionsPage() {
  const profile = await requireRole("client", "/client/missions");
  const supabase = await createClient();

  const { data } = await supabase
    .from("missions")
    .select("*, request:service_requests!inner(*), worker:workers(*, profile:profiles!workers_profile_id_fkey(*))")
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
        <div className="grid gap-4 sm:grid-cols-2">
          {missions.map((mission) => (
            <MissionCard
              key={mission.id}
              href={`/client/demandes/${mission.request_id}`}
              title={mission.request?.title ?? "Mission"}
              city={mission.request?.city ?? null}
              district={mission.request?.district}
              date={mission.assigned_at}
              price={mission.final_amount ?? mission.quoted_amount}
              status={mission.status}
              otherPartyName={
                mission.worker ? `${mission.worker.profile.first_name} ${mission.worker.profile.last_name}` : null
              }
              otherPartyLabel="Professionnel"
            />
          ))}
        </div>
      )}
    </div>
  );
}
