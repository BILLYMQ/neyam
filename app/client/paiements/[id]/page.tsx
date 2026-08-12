import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Logo } from "@/components/ui/logo";
import { PrintButton } from "@/components/ui/print-button";
import { InvoiceStatusBadge } from "@/components/ui/status-badge";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";
import type { Invoice, ServiceRequest } from "@/types";

export const metadata: Metadata = { title: "Facture" };

interface InvoiceWithMission extends Invoice {
  mission: { request: ServiceRequest | null } | null;
}

export default async function ClientInvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireRole("client", "/client/paiements");
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("invoices")
    .select("*, mission:missions(request:service_requests(*))")
    .eq("id", id)
    .eq("client_id", profile.id)
    .single();

  if (!data) {
    notFound();
  }

  const invoice = data as unknown as InvoiceWithMission;

  return (
    <div className="space-y-4 print:space-y-0">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="text-xl font-semibold text-slate-900">Facture</h1>
        <PrintButton />
      </div>

      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-10 shadow-sm print:border-0 print:shadow-none">
        <div className="flex items-start justify-between">
          <Logo size={36} />
          <div className="text-right">
            <p className="text-sm font-semibold text-slate-900">{invoice.invoice_number}</p>
            <InvoiceStatusBadge status={invoice.status} />
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-slate-500">Facturé à</dt>
            <dd className="mt-0.5 font-medium text-slate-900">
              {profile.first_name} {profile.last_name}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Mission</dt>
            <dd className="mt-0.5 font-medium text-slate-900">
              {invoice.mission?.request?.title || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Émise le</dt>
            <dd className="mt-0.5 font-medium text-slate-900">
              {invoice.issued_at ? formatDate(invoice.issued_at) : "—"}
            </dd>
          </div>
          {invoice.paid_at && (
            <div>
              <dt className="text-slate-500">Payée le</dt>
              <dd className="mt-0.5 font-medium text-slate-900">{formatDate(invoice.paid_at)}</dd>
            </div>
          )}
        </div>

        <div className="mt-8 rounded-xl border border-slate-100 bg-slate-50 p-5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">Sous-total</span>
            <span className="font-medium text-slate-900">{formatXaf(invoice.subtotal)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 text-base font-semibold">
            <span className="text-slate-900">Total</span>
            <span className="text-brand-800">{formatXaf(invoice.total)}</span>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-slate-400">
          Document généré électroniquement, sans signature manuscrite requise.
        </p>
      </div>
    </div>
  );
}
