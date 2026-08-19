import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { JobInvitationStatusBadge, StaffingCandidateStatusBadge } from "@/components/ui/status-badge";
import { RespondToInvitationButtons } from "@/components/jobs/respond-to-invitation-buttons";
import { RespondToStaffingButtons } from "@/components/jobs/respond-to-staffing-buttons";
import { MediaConsentSection } from "@/components/jobs/media-consent-section";
import type { Company, JobInvitation, JobPost, MediaConsent, StaffingCandidate, StaffingRequest } from "@/types";

export const metadata: Metadata = { title: "Invitations" };

interface InvitationWithJob extends JobInvitation {
  job_post: JobPost & { company: Pick<Company, "name"> };
}

interface StaffingCandidateWithRequest extends StaffingCandidate {
  staffing_request: StaffingRequest & { company: Pick<Company, "name"> };
}

export default async function WorkerInvitationsPage() {
  const profile = await requireRole("worker", "/worker/invitations");
  const supabase = await createClient();

  const { data: worker } = await supabase
    .from("workers")
    .select("id")
    .eq("profile_id", profile.id)
    .single();

  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const [{ data: invitations }, { data: staffingCandidates }, { data: consents }] = await Promise.all([
    supabase
      .from("job_invitations")
      .select("*, job_post:job_posts(*, company:companies(name))")
      .eq("worker_id", worker.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("staffing_candidates")
      .select("*, staffing_request:staffing_requests(*, company:companies(name))")
      .eq("worker_id", worker.id)
      .order("proposed_at", { ascending: false }),
    supabase.from("media_consents").select("*").eq("worker_id", worker.id).order("consented_at", { ascending: false }),
  ]);

  const invitationList = (invitations ?? []) as unknown as InvitationWithJob[];
  const staffingList = (staffingCandidates ?? []) as unknown as StaffingCandidateWithRequest[];
  const consentList = (consents ?? []) as MediaConsent[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Invitations</h1>
        <p className="mt-1 text-sm text-slate-500">
          Offres d&apos;emploi et propositions de placement temporaire qui vous ont été envoyées.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Invitations à postuler</h2>
        {invitationList.length === 0 ? (
          <EmptyState title="Aucune invitation pour le moment." />
        ) : (
          <div className="space-y-3">
            {invitationList.map((inv) => (
              <Card key={inv.id}>
                <CardContent className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{inv.job_post?.title}</p>
                      <p className="text-sm text-slate-500">{inv.job_post?.company?.name}</p>
                    </div>
                    <JobInvitationStatusBadge status={inv.status} />
                  </div>
                  {inv.message && <p className="text-sm text-slate-700">{inv.message}</p>}
                  {inv.status === "pending" && <RespondToInvitationButtons invitationId={inv.id} />}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Propositions de placement</h2>
        {staffingList.length === 0 ? (
          <EmptyState title="Aucune proposition de placement pour le moment." />
        ) : (
          <div className="space-y-3">
            {staffingList.map((sc) => (
              <Card key={sc.id}>
                <CardContent className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{sc.staffing_request?.title}</p>
                      <p className="text-sm text-slate-500">{sc.staffing_request?.company?.name}</p>
                    </div>
                    <StaffingCandidateStatusBadge status={sc.status} />
                  </div>
                  {sc.staffing_request?.city && (
                    <p className="text-sm text-slate-600">{sc.staffing_request.city}</p>
                  )}
                  {sc.status === "proposed" && <RespondToStaffingButtons staffingCandidateId={sc.id} />}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <MediaConsentSection consents={consentList} />
    </div>
  );
}
