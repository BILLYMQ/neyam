import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PaymentStatusBadge } from "@/components/ui/status-badge";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";
import type { Mission, Payment, Profile, ServiceRequest } from "@/types";

export const metadata: Metadata = { title: "Paiements" };

interface MissionAwaitingPayment extends Mission {
  request: (ServiceRequest & { client: Profile | null }) | null;
}

interface PaymentWithRelations extends Payment {
  mission: { request: ServiceRequest | null } | null;
  client: Profile | null;
}

export default async function AdminPaiementsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: awaitingData }, { data: paymentsData }] = await Promise.all([
    supabase
      .from("missions")
      .select("*, request:service_requests(*, client:profiles(*))")
      .eq("status", "completed")
      .eq("payment_status", "unpaid")
      .order("completed_at", { ascending: false }),
    supabase
      .from("payments")
      .select("*, mission:missions(request:service_requests(*)), client:profiles(*)")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  const awaiting = (awaitingData ?? []) as unknown as MissionAwaitingPayment[];
  const payments = (paymentsData ?? []) as unknown as PaymentWithRelations[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Paiements</h1>
        <p className="mt-1 text-sm text-slate-500">
          Enregistrement administratif des paiements reçus. Aucune intégration Orange Money / MTN
          MoMo réelle n&apos;est encore active — voir lib/payments/providers.ts.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">
          Missions terminées en attente de paiement {awaiting.length > 0 && `(${awaiting.length})`}
        </h2>
        {awaiting.length === 0 ? (
          <EmptyState title="Aucune mission en attente de paiement." />
        ) : (
          <Card>
            <div className="divide-y divide-slate-100">
              {awaiting.map((mission) => (
                <Link
                  key={mission.id}
                  href={`/admin/missions/${mission.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {mission.request?.title || "Mission"}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {mission.request?.client
                        ? `${mission.request.client.first_name} ${mission.request.client.last_name}`
                        : "Client"}{" "}
                      · Terminée le {mission.completed_at ? formatDate(mission.completed_at) : "—"}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-brand-600">Enregistrer le paiement</span>
                </Link>
              ))}
            </div>
          </Card>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Historique des paiements</h2>
        {payments.length === 0 ? (
          <EmptyState title="Aucun paiement enregistré pour le moment." />
        ) : (
          <Card>
            <div className="divide-y divide-slate-100">
              {payments.map((payment) => (
                <div
                  key={payment.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {payment.mission?.request?.title || payment.payment_number}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {payment.client ? `${payment.client.first_name} ${payment.client.last_name}` : "Client"} ·{" "}
                      {PAYMENT_METHOD_LABELS[payment.method]} ·{" "}
                      {payment.paid_at ? formatDate(payment.paid_at) : formatDate(payment.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-slate-900">
                      {formatXaf(payment.amount)}
                    </span>
                    <PaymentStatusBadge status={payment.status} />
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
