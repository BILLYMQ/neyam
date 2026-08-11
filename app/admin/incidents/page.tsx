import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { DisputePriorityBadge, DisputeStatusBadge } from "@/components/ui/status-badge";
import { DISPUTE_CATEGORY_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Dispute, Profile } from "@/types";

export const metadata: Metadata = { title: "Incidents" };

interface DisputeWithProfiles extends Dispute {
  opener: Profile | null;
  target: Profile | null;
}

export default async function AdminIncidentsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from("disputes")
    .select(
      "*, opener:profiles!disputes_opened_by_fkey(*), target:profiles!disputes_against_profile_id_fkey(*)",
    )
    .order("opened_at", { ascending: false })
    .limit(200);

  const disputes = (data ?? []) as unknown as DisputeWithProfiles[];
  const open = disputes.filter((d) => ["open", "reviewing"].includes(d.status));
  const closed = disputes.filter((d) => !["open", "reviewing"].includes(d.status));

  function DisputeRow({ dispute }: { dispute: DisputeWithProfiles }) {
    return (
      <Link
        href={`/admin/incidents/${dispute.id}`}
        className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
      >
        <div>
          <p className="text-sm font-semibold text-slate-900">
            {DISPUTE_CATEGORY_LABELS[dispute.category]}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {dispute.opener ? `${dispute.opener.first_name} ${dispute.opener.last_name}` : "?"} contre{" "}
            {dispute.target ? `${dispute.target.first_name} ${dispute.target.last_name}` : "?"} ·{" "}
            {formatDate(dispute.opened_at)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DisputePriorityBadge priority={dispute.priority} />
          <DisputeStatusBadge status={dispute.status} />
        </div>
      </Link>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Incidents</h1>
        <p className="mt-1 text-sm text-slate-500">Litiges ouverts par les clients et professionnels.</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">
          En attente {open.length > 0 && `(${open.length})`}
        </h2>
        {open.length === 0 ? (
          <EmptyState title="Aucun litige en attente." />
        ) : (
          <Card>
            <div className="divide-y divide-slate-100">
              {open.map((dispute) => (
                <DisputeRow key={dispute.id} dispute={dispute} />
              ))}
            </div>
          </Card>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Historique</h2>
        {closed.length === 0 ? (
          <EmptyState title="Aucun litige clôturé." />
        ) : (
          <Card>
            <div className="divide-y divide-slate-100">
              {closed.map((dispute) => (
                <DisputeRow key={dispute.id} dispute={dispute} />
              ))}
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}
