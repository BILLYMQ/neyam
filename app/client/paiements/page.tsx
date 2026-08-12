import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InvoiceStatusBadge, PaymentStatusBadge } from "@/components/ui/status-badge";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";
import type { Invoice, Payment, ServiceRequest } from "@/types";

export const metadata: Metadata = { title: "Paiements" };

interface PaymentWithMission extends Payment {
  mission: { request: ServiceRequest | null } | null;
}

interface InvoiceWithMission extends Invoice {
  mission: { request: ServiceRequest | null } | null;
}

export default async function ClientPaiementsPage() {
  const profile = await requireRole("client", "/client/paiements");
  const supabase = await createClient();

  const [{ data: paymentsData }, { data: invoicesData }] = await Promise.all([
    supabase
      .from("payments")
      .select("*, mission:missions(request:service_requests(*))")
      .eq("client_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("invoices")
      .select("*, mission:missions(request:service_requests(*))")
      .eq("client_id", profile.id)
      .order("created_at", { ascending: false }),
  ]);

  const payments = (paymentsData ?? []) as unknown as PaymentWithMission[];
  const invoices = (invoicesData ?? []) as unknown as InvoiceWithMission[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Paiements</h1>
        <p className="mt-1 text-sm text-slate-500">
          Les paiements de vos missions sont enregistrés par NEYAM une fois la mission terminée.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Historique des paiements</h2>
        {payments.length === 0 ? (
          <EmptyState title="Aucun paiement pour le moment." />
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
                      {payment.mission?.request?.title || "Mission"}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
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

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Factures</h2>
        {invoices.length === 0 ? (
          <EmptyState title="Aucune facture pour le moment." />
        ) : (
          <Card>
            <div className="divide-y divide-slate-100">
              {invoices.map((invoice) => (
                <Link
                  key={invoice.id}
                  href={`/client/paiements/${invoice.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{invoice.invoice_number}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {invoice.mission?.request?.title || "Mission"} ·{" "}
                      {invoice.issued_at ? formatDate(invoice.issued_at) : formatDate(invoice.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-slate-900">
                      {formatXaf(invoice.total)}
                    </span>
                    <InvoiceStatusBadge status={invoice.status} />
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}
