import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { DisputeStatusBadge } from "@/components/ui/status-badge";
import { DISPUTE_CATEGORY_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Dispute } from "@/types";

export const metadata: Metadata = { title: "Litiges" };

export default async function WorkerDisputesPage() {
  const profile = await requireRole("worker", "/worker/litiges");
  const supabase = await createClient();

  const { data } = await supabase
    .from("disputes")
    .select("*")
    .or(`opened_by.eq.${profile.id},against_profile_id.eq.${profile.id}`)
    .order("opened_at", { ascending: false });

  const disputes = (data ?? []) as Dispute[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Litiges</h1>
        <p className="mt-1 text-sm text-slate-500">
          Litiges que vous avez ouverts ou qui vous concernent.
        </p>
      </div>

      {disputes.length === 0 ? (
        <EmptyState title="Aucun litige pour le moment." />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {disputes.map((dispute) => (
              <Link
                key={dispute.id}
                href={`/worker/litiges/${dispute.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {DISPUTE_CATEGORY_LABELS[dispute.category]}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {dispute.opened_by === profile.id ? "Ouvert par vous" : "Vous concerne"} ·{" "}
                    {formatDate(dispute.opened_at)}
                  </p>
                </div>
                <DisputeStatusBadge status={dispute.status} />
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
