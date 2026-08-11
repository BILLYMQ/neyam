import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { DisputeStatusBadge, DisputePriorityBadge } from "@/components/ui/status-badge";
import { DisputeEvidenceList } from "@/components/disputes/dispute-evidence-list";
import { DisputeEvidenceForm } from "@/components/disputes/dispute-evidence-form";
import { DISPUTE_CATEGORY_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Dispute, DisputeEvidence } from "@/types";

export const metadata: Metadata = { title: "Détail du litige" };

export default async function WorkerDisputeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireRole("worker", "/worker/litiges");
  const { id } = await params;
  const supabase = await createClient();

  const { data: dispute } = await supabase.from("disputes").select("*").eq("id", id).single();

  if (!dispute) {
    notFound();
  }

  const disputeData = dispute as Dispute;

  if (disputeData.opened_by !== profile.id && disputeData.against_profile_id !== profile.id) {
    notFound();
  }

  const { data: evidence } = await supabase
    .from("dispute_evidence")
    .select("*")
    .eq("dispute_id", id)
    .order("created_at", { ascending: false });

  const isClosed = ["resolved", "rejected", "cancelled"].includes(disputeData.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            {DISPUTE_CATEGORY_LABELS[disputeData.category]}
          </h1>
          <p className="mt-1 text-sm text-slate-500">Ouvert le {formatDate(disputeData.opened_at)}</p>
        </div>
        <div className="flex items-center gap-2">
          <DisputePriorityBadge priority={disputeData.priority} />
          <DisputeStatusBadge status={disputeData.status} />
        </div>
      </div>

      <Card>
        <CardContent>
          <h2 className="text-sm font-semibold text-slate-900">Description</h2>
          <p className="mt-2 text-sm text-slate-700">{disputeData.description}</p>
        </CardContent>
      </Card>

      {disputeData.resolution && (
        <Card>
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Résolution</h2>
            <p className="mt-2 text-sm text-slate-700">{disputeData.resolution}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">Preuves</h2>
          <DisputeEvidenceList evidence={(evidence ?? []) as DisputeEvidence[]} />
          {!isClosed && <DisputeEvidenceForm disputeId={disputeData.id} />}
        </CardContent>
      </Card>
    </div>
  );
}
