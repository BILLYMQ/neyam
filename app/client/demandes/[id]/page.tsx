import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import {
  MissionPaymentStatusBadge,
  RequestStatusBadge,
  UrgencyBadge,
} from "@/components/ui/status-badge";
import { RequestImageGallery } from "@/components/requests/request-image-gallery";
import { MissionTimeline } from "@/components/missions/mission-timeline";
import { CancelRequestButton } from "@/components/client/cancel-request-button";
import { QuoteResponseCard } from "@/components/client/quote-response-card";
import { SubmitReviewForm } from "@/components/missions/submit-review-form";
import { OpenDisputeForm } from "@/components/disputes/open-dispute-form";
import { ConversationLaunchButton } from "@/components/messaging/conversation-launch-button";
import { MissionLocationMap } from "@/components/client/mission-location-map";
import { REQUEST_URGENCY_LABELS } from "@/lib/constants";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate, getInitials } from "@/lib/utils";
import type {
  Mission,
  MissionEvent,
  Profile,
  Quote,
  ServiceRequest,
  ServiceRequestImage,
  Worker,
} from "@/types";

export const metadata: Metadata = { title: "Détail de la demande" };

interface MissionWithWorker extends Mission {
  worker: (Worker & { profile: Profile }) | null;
}

export default async function ClientRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireRole("client", "/client/demandes");
  const { id } = await params;
  const supabase = await createClient();

  const { data: request } = await supabase
    .from("service_requests")
    .select("*")
    .eq("id", id)
    .eq("client_id", profile.id)
    .single();

  if (!request) {
    notFound();
  }

  const requestData = request as ServiceRequest;

  const [{ data: images }, { data: mission }, { data: pendingQuote }] = await Promise.all([
    supabase.from("service_request_images").select("*").eq("request_id", id),
    supabase
      .from("missions")
      .select("*, worker:workers(*, profile:profiles!workers_profile_id_fkey(*))")
      .eq("request_id", id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("quotes")
      .select("*")
      .eq("service_request_id", id)
      .eq("status", "sent")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const missionData = mission as unknown as MissionWithWorker | null;
  const quoteData = pendingQuote as Quote | null;

  let events: MissionEvent[] = [];
  let hasReviewed = false;
  if (missionData) {
    const [{ data: eventsData }, { data: existingReview }] = await Promise.all([
      supabase
        .from("mission_events")
        .select("*")
        .eq("mission_id", missionData.id)
        .order("created_at", { ascending: false }),
      missionData.status === "completed"
        ? supabase
            .from("reviews")
            .select("id")
            .eq("mission_id", missionData.id)
            .eq("reviewer_profile_id", profile.id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);
    events = (eventsData ?? []) as MissionEvent[];
    hasReviewed = Boolean(existingReview);
  }

  const canCancel = !["closed", "cancelled"].includes(requestData.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{requestData.title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Soumise le {formatDate(requestData.created_at)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <UrgencyBadge urgency={requestData.urgency} />
          <RequestStatusBadge status={requestData.status} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardContent>
              <h2 className="text-sm font-semibold text-slate-900">Détails</h2>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-slate-500">Ville</dt>
                  <dd className="mt-0.5 text-slate-900">{requestData.city || "—"}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Quartier</dt>
                  <dd className="mt-0.5 text-slate-900">{requestData.district || "—"}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Urgence</dt>
                  <dd className="mt-0.5 text-slate-900">
                    {REQUEST_URGENCY_LABELS[requestData.urgency]}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Budget estimé</dt>
                  <dd className="mt-0.5 text-slate-900">
                    {requestData.estimated_budget
                      ? `${requestData.estimated_budget.toLocaleString("fr-FR")} FCFA`
                      : "Non précisé"}
                  </dd>
                </div>
              </dl>
              {requestData.description && (
                <div className="mt-4">
                  <dt className="text-sm text-slate-500">Description</dt>
                  <dd className="mt-1 text-sm text-slate-700">{requestData.description}</dd>
                </div>
              )}
              <div className="mt-4">
                <dt className="mb-2 text-sm text-slate-500">Photos</dt>
                <RequestImageGallery images={(images ?? []) as ServiceRequestImage[]} />
              </div>
            </CardContent>
          </Card>

          {missionData && (
            <Card>
              <CardContent>
                <h2 className="text-sm font-semibold text-slate-900">Chronologie</h2>
                <div className="mt-4">
                  <MissionTimeline events={events} />
                </div>
              </CardContent>
            </Card>
          )}

          {missionData?.status === "completed" && !hasReviewed && missionData.worker && (
            <Card>
              <CardContent>
                <h2 className="text-sm font-semibold text-slate-900">Évaluer le professionnel</h2>
                <div className="mt-4">
                  <SubmitReviewForm
                    missionId={missionData.id}
                    reviewedProfileId={missionData.worker.profile.id}
                    label="Comment s'est passée la mission ?"
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          {quoteData && (
            <Card>
              <CardContent>
                <h2 className="mb-1 text-sm font-semibold text-slate-900">Devis reçu</h2>
                <QuoteResponseCard quote={quoteData} />
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent>
              <h2 className="text-sm font-semibold text-slate-900">Professionnel</h2>
              {missionData?.worker ? (
                <>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                      {getInitials(
                        missionData.worker.profile.first_name,
                        missionData.worker.profile.last_name,
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {missionData.worker.profile.first_name} {missionData.worker.profile.last_name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {missionData.worker.professional_title || "Professionnel NEYAM"}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <ConversationLaunchButton missionId={missionData.id} basePath="/client/messages" />
                  </div>
                  {["accepted", "on_the_way", "arrived", "working"].includes(missionData.status) && (
                    <div className="mt-4">
                      <p className="mb-2 text-xs font-medium text-slate-500">Position en direct</p>
                      <MissionLocationMap
                        missionId={missionData.id}
                        workerName={`${missionData.worker.profile.first_name} ${missionData.worker.profile.last_name}`}
                      />
                    </div>
                  )}
                </>
              ) : (
                <p className="mt-2 text-sm text-slate-500">
                  Aucun professionnel affecté pour le moment.
                </p>
              )}
            </CardContent>
          </Card>

          {missionData?.status === "completed" && (
            <Card>
              <CardContent>
                <h2 className="text-sm font-semibold text-slate-900">Finances</h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500">Statut du paiement</dt>
                    <dd>
                      <MissionPaymentStatusBadge status={missionData.payment_status} />
                    </dd>
                  </div>
                  {missionData.final_amount !== null && (
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-500">Montant final</dt>
                      <dd className="font-medium text-slate-900">
                        {formatXaf(missionData.final_amount)}
                      </dd>
                    </div>
                  )}
                </dl>
              </CardContent>
            </Card>
          )}

          {missionData?.status === "completed" && missionData.worker && (
            <Card>
              <CardContent>
                <h2 className="mb-3 text-sm font-semibold text-slate-900">Un problème ?</h2>
                <OpenDisputeForm
                  missionId={missionData.id}
                  againstProfileId={missionData.worker.profile.id}
                />
              </CardContent>
            </Card>
          )}

          {canCancel && (
            <Card>
              <CardContent>
                <h2 className="mb-3 text-sm font-semibold text-slate-900">Annuler</h2>
                <CancelRequestButton requestId={requestData.id} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
