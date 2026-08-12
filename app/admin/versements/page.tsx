import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PayoutStatusBadge } from "@/components/ui/status-badge";
import { TriggerPayoutForm } from "@/components/admin/trigger-payout-form";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";
import type { Profile, Worker, WorkerPayout } from "@/types";

export const metadata: Metadata = { title: "Versements" };

interface WorkerRow {
  worker: Worker & { profile: Profile };
  net_amount: number;
}

interface PayoutWithWorker extends WorkerPayout {
  worker: (Worker & { profile: Profile }) | null;
}

export default async function AdminVersementsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: availableEarnings }, { data: payoutsData }] = await Promise.all([
    supabase
      .from("worker_earnings")
      .select("worker_id, net_amount, worker:workers(*, profile:profiles!workers_profile_id_fkey(*))")
      .eq("status", "available"),
    supabase
      .from("worker_payouts")
      .select("*, worker:workers(*, profile:profiles!workers_profile_id_fkey(*))")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  const totalsByWorker = new Map<string, WorkerRow>();
  for (const row of (availableEarnings ?? []) as unknown as {
    worker_id: string;
    net_amount: number;
    worker: (Worker & { profile: Profile }) | null;
  }[]) {
    if (!row.worker) continue;
    const existing = totalsByWorker.get(row.worker_id);
    if (existing) {
      existing.net_amount += row.net_amount;
    } else {
      totalsByWorker.set(row.worker_id, { worker: row.worker, net_amount: row.net_amount });
    }
  }
  const workerRows = Array.from(totalsByWorker.values()).sort((a, b) => b.net_amount - a.net_amount);

  const payouts = (payoutsData ?? []) as unknown as PayoutWithWorker[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Versements</h1>
        <p className="mt-1 text-sm text-slate-500">
          Versez administrativement les revenus disponibles à chaque professionnel. La réclamation
          des revenus est atomique : un versement ne peut jamais être effectué deux fois pour le
          même revenu.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">
          Professionnels avec un solde disponible {workerRows.length > 0 && `(${workerRows.length})`}
        </h2>
        {workerRows.length === 0 ? (
          <EmptyState title="Aucun solde disponible à verser." />
        ) : (
          <Card>
            <div className="divide-y divide-slate-100">
              {workerRows.map((row) => (
                <div
                  key={row.worker.id}
                  className="flex flex-wrap items-start justify-between gap-3 px-5 py-4 sm:px-6"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {row.worker.profile.first_name} {row.worker.profile.last_name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {row.worker.professional_title || "Professionnel NEYAM"}
                    </p>
                  </div>
                  <TriggerPayoutForm workerId={row.worker.id} availableAmount={row.net_amount} />
                </div>
              ))}
            </div>
          </Card>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Historique des versements</h2>
        {payouts.length === 0 ? (
          <EmptyState title="Aucun versement effectué pour le moment." />
        ) : (
          <Card>
            <div className="divide-y divide-slate-100">
              {payouts.map((payout) => (
                <div
                  key={payout.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {payout.worker
                        ? `${payout.worker.profile.first_name} ${payout.worker.profile.last_name}`
                        : "Professionnel"}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {payout.payout_number} ·{" "}
                      {payout.processed_at ? formatDate(payout.processed_at) : formatDate(payout.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-slate-900">
                      {formatXaf(payout.amount)}
                    </span>
                    <PayoutStatusBadge status={payout.status} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}
