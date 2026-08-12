import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Logo } from "@/components/ui/logo";
import { PrintButton } from "@/components/ui/print-button";
import { QuoteStatusBadge } from "@/components/ui/status-badge";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";
import type { Quote, ServiceRequest } from "@/types";

export const metadata: Metadata = { title: "Devis" };

interface QuoteWithRequest extends Quote {
  service_request: ServiceRequest | null;
}

export default async function ClientQuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireRole("client", "/client/demandes");
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("quotes")
    .select("*, service_request:service_requests(*)")
    .eq("id", id)
    .eq("client_id", profile.id)
    .single();

  if (!data) {
    notFound();
  }

  const quote = data as unknown as QuoteWithRequest;

  return (
    <div className="space-y-4 print:space-y-0">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="text-xl font-semibold text-slate-900">Devis</h1>
        <PrintButton />
      </div>

      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-10 shadow-sm print:border-0 print:shadow-none">
        <div className="flex items-start justify-between">
          <Logo size={36} />
          <div className="text-right">
            <p className="text-sm font-semibold text-slate-900">{quote.quote_number}</p>
            <QuoteStatusBadge status={quote.status} />
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-slate-500">Devis pour</dt>
            <dd className="mt-0.5 font-medium text-slate-900">
              {profile.first_name} {profile.last_name}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Demande</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{quote.service_request?.title || "—"}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Émis le</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{formatDate(quote.created_at)}</dd>
          </div>
          {quote.valid_until && (
            <div>
              <dt className="text-slate-500">Valable jusqu&apos;au</dt>
              <dd className="mt-0.5 font-medium text-slate-900">{formatDate(quote.valid_until)}</dd>
            </div>
          )}
        </div>

        {quote.description && (
          <div className="mt-6">
            <dt className="text-sm text-slate-500">Description</dt>
            <dd className="mt-1 text-sm text-slate-700">{quote.description}</dd>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-5 text-base font-semibold">
          <span className="text-slate-900">Montant proposé</span>
          <span className="text-brand-800">{formatXaf(quote.amount)}</span>
        </div>

        <p className="mt-8 text-center text-xs text-slate-400">
          Document généré électroniquement, sans signature manuscrite requise.
        </p>
      </div>
    </div>
  );
}
