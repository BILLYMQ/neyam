import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StaffingCandidateStatusBadge, StaffingRequestStatusBadge } from "@/components/ui/status-badge";
import { StaffingRequestStatusActions } from "@/components/admin/staffing-request-status-actions";
import { ProposeStaffingCandidatesForm } from "@/components/admin/propose-staffing-candidates-form";
import type { Company, Profile, StaffingCandidate, StaffingRequest, Worker } from "@/types";

export const metadata: Metadata = { title: "Placements temporaires" };

interface StaffingRequestRow extends StaffingRequest {
  company: Pick<Company, "name">;
}

interface StaffingCandidateRow extends StaffingCandidate {
  worker: { profile: Pick<Profile, "first_name" | "last_name"> };
}

export default async function AdminStaffingPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: requests }, { data: verifiedWorkers }] = await Promise.all([
    supabase
      .from("staffing_requests")
      .select("*, company:companies(name)")
      .order("created_at", { ascending: false }),
    supabase
      .from("workers")
      .select("id, profile:profiles(first_name, last_name)")
      .eq("verification_status", "verified")
      .limit(100),
  ]);

  const requestList = (requests ?? []) as unknown as StaffingRequestRow[];
  const requestIds = requestList.map((r) => r.id);

  const { data: candidates } =
    requestIds.length > 0
      ? await supabase
          .from("staffing_candidates")
          .select("*, worker:workers(profile:profiles(first_name, last_name))")
          .in("staffing_request_id", requestIds)
      : { data: [] };

  const candidateList = (candidates ?? []) as unknown as (StaffingCandidateRow & {
    staffing_request_id: string;
  })[];

  const workerOptions = (
    (verifiedWorkers ?? []) as unknown as (Pick<Worker, "id"> & {
      profile: Pick<Profile, "first_name" | "last_name">;
    })[]
  ).map((w) => ({ workerId: w.id, name: `${w.profile?.first_name} ${w.profile?.last_name}` }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Placements temporaires</h1>
        <p className="mt-1 text-sm text-slate-500">
          Console de sourcing NEYAM : examinez les demandes des entreprises et proposez des
          professionnels vérifiés.
        </p>
      </div>

      {requestList.length === 0 ? (
        <EmptyState title="Aucune demande de placement." />
      ) : (
        <div className="space-y-3">
          {requestList.map((request) => {
            const requestCandidates = candidateList.filter((c) => c.staffing_request_id === request.id);
            const alreadyProposedIds = new Set(requestCandidates.map((c) => c.worker_id));
            return (
              <Card key={request.id}>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{request.title}</p>
                      <p className="text-xs text-slate-500">
                        {request.company?.name} · {request.number_of_workers} professionnel(s) ·{" "}
                        {request.city ?? "Ville non précisée"}
                      </p>
                    </div>
                    <StaffingRequestStatusBadge status={request.status} />
                  </div>

                  {request.description && <p className="text-sm text-slate-700">{request.description}</p>}

                  {requestCandidates.length > 0 && (
                    <div className="space-y-1 border-t border-slate-100 pt-3">
                      <p className="text-xs font-medium text-slate-500">Candidats proposés</p>
                      {requestCandidates.map((c) => (
                        <div key={c.id} className="flex items-center justify-between text-sm">
                          <span className="text-slate-800">
                            {c.worker?.profile?.first_name} {c.worker?.profile?.last_name}
                          </span>
                          <StaffingCandidateStatusBadge status={c.status} />
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3">
                    <StaffingRequestStatusActions staffingRequestId={request.id} status={request.status} />
                    {!["completed", "cancelled"].includes(request.status) && (
                      <ProposeStaffingCandidatesForm
                        staffingRequestId={request.id}
                        candidates={workerOptions.map((w) => ({
                          ...w,
                          alreadyProposed: alreadyProposedIds.has(w.workerId),
                        }))}
                      />
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
