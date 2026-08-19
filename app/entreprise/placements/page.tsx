import type { Metadata } from "next";
import { requireCompanyContext } from "@/lib/auth/company";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StaffingRequestStatusBadge, StaffingCandidateStatusBadge } from "@/components/ui/status-badge";
import { CreateStaffingRequestForm } from "@/components/company/create-staffing-request-form";
import { CancelStaffingRequestButton } from "@/components/company/cancel-staffing-request-button";
import type { Profile, ServiceCategory, StaffingCandidate, StaffingRequest } from "@/types";

export const metadata: Metadata = { title: "Placements temporaires" };

interface CandidateWithProfile extends StaffingCandidate {
  worker: { profile: Pick<Profile, "first_name" | "last_name"> };
}

export default async function EntreprisePlacementsPage() {
  const ctx = await requireCompanyContext();
  const supabase = await createClient();

  const [{ data: requests }, { data: categories }] = await Promise.all([
    supabase
      .from("staffing_requests")
      .select("*")
      .eq("company_id", ctx.companyId)
      .order("created_at", { ascending: false }),
    supabase.from("service_categories").select("id, name").eq("is_active", true).order("name"),
  ]);

  const requestList = (requests ?? []) as StaffingRequest[];
  const requestIds = requestList.map((r) => r.id);

  const { data: candidates } =
    requestIds.length > 0
      ? await supabase
          .from("staffing_candidates")
          .select("*, worker:workers(profile:profiles(first_name, last_name))")
          .in("staffing_request_id", requestIds)
      : { data: [] };

  const candidateList = (candidates ?? []) as unknown as (CandidateWithProfile & {
    staffing_request_id: string;
  })[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Placements temporaires</h1>
          <p className="mt-1 text-sm text-slate-500">
            NEYAM se charge de sourcer et proposer des professionnels pour vos besoins ponctuels.
          </p>
        </div>
      </div>

      <CreateStaffingRequestForm companyId={ctx.companyId} categories={(categories ?? []) as ServiceCategory[]} />

      {requestList.length === 0 ? (
        <EmptyState title="Aucune demande de placement." />
      ) : (
        <div className="space-y-3">
          {requestList.map((request) => {
            const requestCandidates = candidateList.filter((c) => c.staffing_request_id === request.id);
            const canCancel = ["draft", "submitted", "reviewing"].includes(request.status);
            return (
              <Card key={request.id}>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{request.title}</p>
                      <p className="text-xs text-slate-500">
                        {request.number_of_workers} professionnel(s) · {request.city ?? "Ville non précisée"}
                      </p>
                    </div>
                    <StaffingRequestStatusBadge status={request.status} />
                  </div>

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

                  {canCancel && <CancelStaffingRequestButton staffingRequestId={request.id} />}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
