import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { EarningStatusBadge, PayoutStatusBadge } from "@/components/ui/status-badge";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";
import type { ServiceRequest, WorkerEarning, WorkerPayout } from "@/types";

export const metadata: Metadata = { title: "Revenus" };

interface EarningWithRequest extends WorkerEarning {
  mission: { request: ServiceRequest | null } | null;
}

export default async function WorkerRevenusPage() {
  const profile = await requireRole("worker", "/worker/revenus");
  const supabase = await createClient();

  const { data: worker } = await supabase
    .from("workers")
    .select("id")
    .eq("profile_id", profile.id)
    .single();

  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const [{ data: earningsData }, { data: payoutsData }, { data: statsData }] = await Promise.all([
    supabase
      .from("worker_earnings")
      .select("*, mission:missions(request:service_requests(*))")
      .eq("worker_id", worker.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("worker_payouts")
      .select("*")
      .eq("worker_id", worker.id)
      .order("created_at", { ascending: false }),
    supabase.rpc("worker_rating_stats", { p_worker_id: worker.id }),
  ]);

  const earnings = (earningsData ?? []) as unknown as EarningWithRequest[];
  const payouts = (payoutsData ?? []) as WorkerPayout[];
  const stats = statsData?.[0] as { avg_rating: number; review_count: number } | undefined;

  const available = earnings.filter((e) => e.status === "available");
  const availableTotal = available.reduce((sum, e) => sum + e.net_amount, 0);
  const lifetimeTotal = earnings
    .filter((e) => e.status !== "cancelled")
    .reduce((sum, e) => sum + e.net_amount, 0);
  const heldTotal = earnings.filter((e) => e.status === "held").reduce((sum, e) => sum + e.net_amount, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Revenus</h1>
        <p className="mt-1 text-sm text-slate-500">
          Le versement de vos revenus disponibles est effectué administrativement par NEYAM.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent>
            <p className="text-xs font-medium text-slate-500">Disponible</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{formatXaf(availableTotal)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-xs font-medium text-slate-500">Total perçu (net)</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{formatXaf(lifetimeTotal)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-xs font-medium text-slate-500">Bloqué (litige)</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{formatXaf(heldTotal)}</p>
          </CardContent>
        </Card>
      </div>

      {stats && stats.review_count > 0 && (
        <p className="text-sm text-slate-500">
          Note moyenne : <span className="font-semibold text-slate-900">{stats.avg_rating.toFixed(1)}/5</span>{" "}
          ({stats.review_count} avis)
        </p>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Détail des missions payées</h2>
        {earnings.length === 0 ? (
          <EmptyState title="Aucun revenu pour le moment." />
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
                      {earning.mission?.request?.title || "Mission"}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Brut {formatXaf(earning.gross_amount)} · Commission NEYAM {formatXaf(earning.neya_fee)} ·{" "}
                      {formatDate(earning.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-slate-900">
                      {formatXaf(earning.net_amount)}
                    </span>
                    <EarningStatusBadge status={earning.status} />
                  </div>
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
                    <p className="text-sm font-semibold text-slate-900">{payout.payout_number}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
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
