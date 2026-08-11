import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { DisputePriorityBadge, DisputeStatusBadge } from "@/components/ui/status-badge";
import { DisputeEvidenceList } from "@/components/disputes/dispute-evidence-list";
import { ResolveDisputeForm } from "@/components/admin/resolve-dispute-form";
import { DISPUTE_CATEGORY_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Dispute, DisputeEvidence, Profile } from "@/types";

export const metadata: Metadata = { title: "Détail du litige" };

interface DisputeWithProfiles extends Dispute {
  opener: Profile | null;
  target: Profile | null;
}

export default async function AdminIncidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();

  const { data: dispute } = await supabase
    .from("disputes")
    .select(
      "*, opener:profiles!disputes_opened_by_fkey(*), target:profiles!disputes_against_profile_id_fkey(*)",
    )
    .eq("id", id)
    .single();

  if (!dispute) {
    notFound();
  }

  const disputeData = dispute as unknown as DisputeWithProfiles;

  const { data: evidence } = await supabase
    .from("dispute_evidence")
    .select("*")
    .eq("dispute_id", id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            {DISPUTE_CATEGORY_LABELS[disputeData.category]}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Ouvert le {formatDate(disputeData.opened_at)} ·{" "}
            <Link href={`/admin/missions/${disputeData.mission_id}`} className="text-brand-600 hover:underline">
              voir la mission
            </Link>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DisputePriorityBadge priority={disputeData.priority} />
          <DisputeStatusBadge status={disputeData.status} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardContent>
              <h2 className="text-sm font-semibold text-slate-900">Description</h2>
              <p className="mt-2 text-sm text-slate-700">{disputeData.description}</p>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-slate-500">Ouvert par</dt>
                  <dd className="mt-0.5 text-slate-900">
                    {disputeData.opener
                      ? `${disputeData.opener.first_name} ${disputeData.opener.last_name}`
                      : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Concerne</dt>
                  <dd className="mt-0.5 text-slate-900">
                    {disputeData.target
                      ? `${disputeData.target.first_name} ${disputeData.target.last_name}`
                      : "—"}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h2 className="text-sm font-semibold text-slate-900">Preuves</h2>
              <div className="mt-4">
                <DisputeEvidenceList evidence={(evidence ?? []) as DisputeEvidence[]} />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardContent>
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Traiter le litige</h2>
            <ResolveDisputeForm disputeId={disputeData.id} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
