import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { EarningStatusBadge } from "@/components/ui/status-badge";
import { HoldEarningButton } from "@/components/admin/hold-earning-button";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";
import type { Profile, ServiceRequest, Worker, WorkerEarning } from "@/types";

export const metadata: Metadata = { title: "Revenus" };

interface EarningWithRelations extends WorkerEarning {
  mission: { request: ServiceRequest | null } | null;
  worker: (Worker & { profile: Profile }) | null;
}

export default async function AdminRevenusPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from("worker_earnings")
    .select("*, mission:missions(request:service_requests(*)), worker:workers(*, profile:profiles!workers_profile_id_fkey(*))")
    .order("created_at", { ascending: false })
    .limit(200);

  const earnings = (data ?? []) as unknown as EarningWithRelations[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Revenus des professionnels</h1>
        <p className="mt-1 text-sm text-slate-500">
          Bloquez un revenu en cas de litige en cours ; il ne sera alors plus versable tant qu&apos;il
          n&apos;est pas débloqué.
        </p>
      </div>

      {earnings.length === 0 ? (
        <EmptyState title="Aucun revenu enregistré pour le moment." />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {earnings.map((earning) => (
              <div
                key={earning.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {earning.worker
                      ? `${earning.worker.profile.first_name} ${earning.worker.profile.last_name}`
                      : "Professionnel"}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {earning.mission?.request?.title || "Mission"} · {formatDate(earning.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-900">
                    {formatXaf(earning.net_amount)}
                  </span>
                  <EarningStatusBadge status={earning.status} />
                  <HoldEarningButton missionId={earning.mission_id} status={earning.status} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
