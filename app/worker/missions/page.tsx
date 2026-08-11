import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { MissionStatusBadge, UrgencyBadge } from "@/components/ui/status-badge";
import { formatDate } from "@/lib/utils";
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
    <Card>
      <div className="divide-y divide-slate-100">
        {missions.map((mission) => (
          <Link
            key={mission.id}
            href={`/worker/missions/${mission.id}`}
            className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
          >
            <div>
              <p className="text-sm font-semibold text-slate-900">{mission.request?.title}</p>
              <p className="mt-0.5 text-xs text-slate-500">
                {mission.request?.city || "Ville non renseignée"} · {formatDate(mission.assigned_at)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {mission.request && <UrgencyBadge urgency={mission.request.urgency} />}
              <MissionStatusBadge status={mission.status} />
            </div>
          </Link>
        ))}
      </div>
    </Card>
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
