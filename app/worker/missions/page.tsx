import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { EmptyState } from "@/components/ui/empty-state";
import { MissionCard } from "@/components/missions/mission-card";
import type { Mission, ServiceRequest } from "@/types";

export const metadata: Metadata = { title: "Missions" };

interface MissionWithRequest extends Mission {
  request: ServiceRequest;
}

function MissionList({ missions }: { missions: MissionWithRequest[] }) {
  if (missions.length === 0) {
    return <EmptyState title="Aucune mission dans cette catégorie." />;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {missions.map((mission) => (
        <MissionCard
          key={mission.id}
          href={`/worker/missions/${mission.id}`}
          title={mission.request?.title ?? "Mission"}
          city={mission.request?.city ?? null}
          district={mission.request?.district}
          date={mission.assigned_at}
          price={mission.final_amount ?? mission.quoted_amount}
          status={mission.status}
          urgency={mission.request?.urgency}
        />
      ))}
    </div>
  );
}

export default async function WorkerMissionsPage() {
  const profile = await requireRole("worker", "/worker/missions");
  const supabase = await createClient();

  const { data: worker } = await supabase
    .from("workers")
    .select("id")
    .eq("profile_id", profile.id)
    .single();

  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const { data } = await supabase
    .from("missions")
    .select("*, request:service_requests(*)")
    .eq("worker_id", worker.id)
    .order("assigned_at", { ascending: false });

  const missions = (data ?? []) as unknown as MissionWithRequest[];

  const proposals = missions.filter((m) => m.status === "assigned");
  const active = missions.filter((m) =>
    ["accepted", "on_the_way", "arrived", "working"].includes(m.status),
  );
  const history = missions.filter((m) =>
    ["completed", "cancelled", "declined"].includes(m.status),
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Missions</h1>
        <p className="mt-1 text-sm text-slate-500">
          Vos propositions de mission, vos missions en cours et votre historique.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">
          Nouvelles propositions {proposals.length > 0 && `(${proposals.length})`}
        </h2>
        <MissionList missions={proposals} />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">En cours</h2>
        <MissionList missions={active} />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Historique</h2>
        <MissionList missions={history} />
      </section>
    </div>
  );
}
