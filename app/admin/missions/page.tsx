import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { MissionStatusBadge } from "@/components/ui/status-badge";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MISSION_STATUS_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Mission, MissionStatus, Profile, ServiceRequest, Worker } from "@/types";

export const metadata: Metadata = { title: "Missions" };

interface MissionWithRelations extends Mission {
  request: ServiceRequest;
  worker: (Worker & { profile: Profile }) | null;
}

export default async function AdminMissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string; ville?: string }>;
}) {
  await requireAdmin();
  const { statut = "all", ville = "" } = await searchParams;

  const supabase = await createClient();
  let query = supabase
    .from("missions")
    .select("*, request:service_requests(*), worker:workers(*, profile:profiles(*))")
    .order("assigned_at", { ascending: false });

  if (statut !== "all") {
    query = query.eq("status", statut as MissionStatus);
  }

  const { data } = await query;
  let missions = (data ?? []) as unknown as MissionWithRelations[];

  if (ville) {
    missions = missions.filter((m) => m.request?.city?.toLowerCase().includes(ville.toLowerCase()));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Missions</h1>
        <p className="mt-1 text-sm text-slate-500">
          Vue d&apos;ensemble des missions et de leur avancement.
        </p>
      </div>

      <Card>
        <CardContent>
          <form method="GET" className="flex flex-wrap items-end gap-4">
            <div className="w-48">
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Statut</label>
              <Select name="statut" defaultValue={statut}>
                <option value="all">Tous</option>
                {Object.entries(MISSION_STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="w-48">
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Ville</label>
              <Input name="ville" defaultValue={ville} placeholder="Ex : Douala" />
            </div>
            <Button type="submit" variant="outline">
              Filtrer
            </Button>
          </form>
        </CardContent>
      </Card>

      {missions.length === 0 ? (
        <EmptyState title="Aucune mission ne correspond à ces filtres." />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {missions.map((mission) => (
              <Link
                key={mission.id}
                href={`/admin/missions/${mission.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{mission.request?.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {mission.worker
                      ? `${mission.worker.profile.first_name} ${mission.worker.profile.last_name}`
                      : "Non affecté"}{" "}
                    · {mission.request?.city || "Ville non renseignée"} ·{" "}
                    {formatDate(mission.assigned_at)}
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
