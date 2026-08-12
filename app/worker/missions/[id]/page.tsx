import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import {
  MissionPaymentStatusBadge,
  MissionStatusBadge,
  UrgencyBadge,
} from "@/components/ui/status-badge";
import { MissionTimeline } from "@/components/missions/mission-timeline";
import { MissionResponseForm } from "@/components/worker/mission-response-form";
import { MissionProgressActions } from "@/components/worker/mission-progress-actions";
import { SubmitReviewForm } from "@/components/missions/submit-review-form";
import { OpenDisputeForm } from "@/components/disputes/open-dispute-form";
import { ConversationLaunchButton } from "@/components/messaging/conversation-launch-button";
import { LocationShareToggle } from "@/components/worker/location-share-toggle";
import { REQUEST_URGENCY_LABELS } from "@/lib/constants";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";
import type { Mission, MissionEvent, ServiceRequest } from "@/types";

export const metadata: Metadata = { title: "Détail de la mission" };

interface MissionWithRequest extends Mission {
  request: ServiceRequest;
}

export default async function WorkerMissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireRole("worker", "/worker/missions");
  const { id } = await params;
  const supabase = await createClient();

  const { data: worker } = await supabase
    .from("workers")
    .select("id")
    .eq("profile_id", profile.id)
    .single();

  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const { data: mission } = await supabase
    .from("missions")
    .select("*, request:service_requests(*)")
    .eq("id", id)
    .eq("worker_id", worker.id)
    .single();

  if (!mission) {
    notFound();
  }

  const missionData = mission as unknown as MissionWithRequest;

  const { data: events } = await supabase
    .from("mission_events")
    .select("*")
    .eq("mission_id", id)
    .order("created_at", { ascending: false });

  const isCompleted = missionData.status === "completed";
  let hasReviewed = false;
  if (isCompleted) {
    const { data: existingReview } = await supabase
      .from("reviews")
      .select("id")
      .eq("mission_id", id)
      .eq("reviewer_profile_id", profile.id)
      .maybeSingle();
    hasReviewed = Boolean(existingReview);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{missionData.request?.title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {missionData.request?.city || "Ville non renseignée"}
            {missionData.request?.district ? `, ${missionData.request.district}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {missionData.request && <UrgencyBadge urgency={missionData.request.urgency} />}
          <MissionStatusBadge status={missionData.status} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardContent>
              <h2 className="text-sm font-semibold text-slate-900">Détails de la demande</h2>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-slate-500">Urgence</dt>
                  <dd className="mt-0.5 text-slate-900">
                    {missionData.request ? REQUEST_URGENCY_LABELS[missionData.request.urgency] : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Date souhaitée</dt>
                  <dd className="mt-0.5 text-slate-900">
                    {missionData.request?.preferred_date
                      ? formatDate(missionData.request.preferred_date)
                      : "Non précisée"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Adresse</dt>
                  <dd className="mt-0.5 text-slate-900">
                    {missionData.request?.address || "Non précisée"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Budget estimé</dt>
                  <dd className="mt-0.5 text-slate-900">
                    {missionData.request?.estimated_budget
                      ? `${missionData.request.estimated_budget.toLocaleString("fr-FR")} FCFA`
                      : "Non précisé"}
                  </dd>
                </div>
              </dl>
              {missionData.request?.description && (
                <div className="mt-4">
                  <dt className="text-sm text-slate-500">Description</dt>
                  <dd className="mt-1 text-sm text-slate-700">{missionData.request.description}</dd>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h2 className="text-sm font-semibold text-slate-900">Chronologie</h2>
              <div className="mt-4">
                <MissionTimeline events={(events ?? []) as MissionEvent[]} />
              </div>
            </CardContent>
          </Card>

          {isCompleted && !hasReviewed && missionData.request?.client_id && (
            <Card>
              <CardContent>
                <h2 className="text-sm font-semibold text-slate-900">Évaluer le client</h2>
                <div className="mt-4">
                  <SubmitReviewForm
                    missionId={missionData.id}
                    reviewedProfileId={missionData.request.client_id}
                    label="Comment s'est passée la mission avec ce client ?"
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          {isCompleted && (
            <Card className="h-fit">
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
                  {missionData.worker_amount !== null && (
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-500">Votre part</dt>
                      <dd className="font-medium text-slate-900">
                        {formatXaf(missionData.worker_amount)}
                      </dd>
                    </div>
                  )}
                </dl>
              </CardContent>
            </Card>
          )}

          <Card className="h-fit">
            <CardContent>
              <h2 className="text-sm font-semibold text-slate-900">Actions</h2>
              <div className="mt-4 space-y-4">
                {missionData.status === "assigned" && (
                  <MissionResponseForm missionId={missionData.id} />
                )}
                {["accepted", "on_the_way", "arrived", "working"].includes(missionData.status) && (
                  <>
                    <MissionProgressActions missionId={missionData.id} currentStatus={missionData.status} />
                    <ConversationLaunchButton missionId={missionData.id} basePath="/worker/messages" />
                    <LocationShareToggle missionId={missionData.id} />
                  </>
                )}
                {isCompleted && missionData.request?.client_id && (
                  <OpenDisputeForm
                    missionId={missionData.id}
                    againstProfileId={missionData.request.client_id}
                  />
                )}
                {["cancelled", "declined"].includes(missionData.status) && (
                  <p className="text-sm text-slate-500">Aucune action disponible.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
