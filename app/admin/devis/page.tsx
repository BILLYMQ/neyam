import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { QuoteStatusBadge } from "@/components/ui/status-badge";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";
import type { Profile, Quote, ServiceRequest } from "@/types";

export const metadata: Metadata = { title: "Devis" };

interface QuoteWithRequest extends Quote {
  service_request: (ServiceRequest & { client: Profile | null }) | null;
}

export default async function AdminDevisPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from("quotes")
    .select("*, service_request:service_requests(*, client:profiles(*))")
    .order("created_at", { ascending: false })
    .limit(100);

  const quotes = (data ?? []) as unknown as QuoteWithRequest[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Devis</h1>
        <p className="mt-1 text-sm text-slate-500">
          Tous les devis envoyés aux clients. Créez un nouveau devis depuis le détail d&apos;une demande.
        </p>
      </div>

      {quotes.length === 0 ? (
        <EmptyState title="Aucun devis pour le moment." />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {quotes.map((quote) => (
              <Link
                key={quote.id}
                href={`/admin/demandes/${quote.service_request_id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {quote.service_request?.title || quote.quote_number}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {quote.service_request?.client
                      ? `${quote.service_request.client.first_name} ${quote.service_request.client.last_name}`
                      : "Client"}{" "}
                    · {quote.quote_number} · {formatDate(quote.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-900">
                    {formatXaf(quote.amount)}
                  </span>
                  <QuoteStatusBadge status={quote.status} />
                </div>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
