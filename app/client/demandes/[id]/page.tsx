import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { RequestStatusBadge, UrgencyBadge } from "@/components/ui/status-badge";
import { RequestImageGallery } from "@/components/requests/request-image-gallery";
import { MissionTimeline } from "@/components/missions/mission-timeline";
import { CancelRequestButton } from "@/components/client/cancel-request-button";
import { REQUEST_URGENCY_LABELS } from "@/lib/constants";
import { formatDate, getInitials } from "@/lib/utils";
import type {
  Mission,
  MissionEvent,
  Profile,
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

  const [{ data: images }, { data: mission }] = await Promise.all([
    supabase.from("service_request_images").select("*").eq("request_id", id),
    supabase
      .from("missions")
      .select("*, worker:workers(*, profile:profiles(*))")
      .eq("request_id", id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const missionData = mission as unknown as MissionWithWorker | null;

  let events: MissionEvent[] = [];
  if (missionData) {
    const { data } = await supabase
      .from("mission_events")
      .select("*")
      .eq("mission_id", missionData.id)
      .order("created_at", { ascending: false });
    events = (data ?? []) as MissionEvent[];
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
        </div>

        <div className="space-y-6">
          <Card>
            <CardContent>
              <h2 className="text-sm font-semibold text-slate-900">Professionnel</h2>
              {missionData?.worker ? (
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
                      {missionData.worker.professional_title || "Professionnel NEYA"}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-500">
                  Aucun professionnel affecté pour le moment.
                </p>
              )}
            </CardContent>
          </Card>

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
