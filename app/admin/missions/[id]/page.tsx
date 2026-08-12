import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import {
  MissionPaymentStatusBadge,
  MissionStatusBadge,
  UrgencyBadge,
} from "@/components/ui/status-badge";
import { MissionTimeline } from "@/components/missions/mission-timeline";
import { CancelMissionButton } from "@/components/admin/cancel-mission-button";
import { RecordPaymentForm } from "@/components/admin/record-payment-form";
import { ConversationLaunchButton } from "@/components/messaging/conversation-launch-button";
import { getInitials } from "@/lib/utils";
import { formatXaf } from "@/lib/finance/commission";
import type { Mission, MissionEvent, Profile, ServiceRequest, Worker } from "@/types";

export const metadata: Metadata = { title: "Détail de la mission" };

interface MissionWithRelations extends Mission {
  request: ServiceRequest & { client: Profile };
  worker: (Worker & { profile: Profile }) | null;
}

export default async function AdminMissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();

  const { data: mission } = await supabase
    .from("missions")
    .select("*, request:service_requests(*, client:profiles(*)), worker:workers(*, profile:profiles!workers_profile_id_fkey(*))")
    .eq("id", id)
    .single();

  if (!mission) {
    notFound();
  }

  const missionData = mission as unknown as MissionWithRelations;

  const { data: events } = await supabase
    .from("mission_events")
    .select("*")
    .eq("mission_id", id)
    .order("created_at", { ascending: false });

  const canCancel = !["completed", "cancelled"].includes(missionData.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{missionData.request?.title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Demande de {missionData.request?.client?.first_name}{" "}
            {missionData.request?.client?.last_name} ·{" "}
            <Link href={`/admin/demandes/${missionData.request_id}`} className="text-brand-600 hover:underline">
              voir la demande
            </Link>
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
              <h2 className="text-sm font-semibold text-slate-900">Chronologie</h2>
              <div className="mt-4">
                <MissionTimeline events={(events ?? []) as MissionEvent[]} />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardContent>
              <h2 className="text-sm font-semibold text-slate-900">Professionnel affecté</h2>
              {missionData.worker ? (
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                    {getInitials(missionData.worker.profile.first_name, missionData.worker.profile.last_name)}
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
              ) : (
                <p className="mt-2 text-sm text-slate-500">Aucun professionnel affecté.</p>
              )}
            </CardContent>
          </Card>

          {missionData.status === "completed" && (
            <Card>
              <CardContent>
                <h2 className="mb-3 text-sm font-semibold text-slate-900">Paiement</h2>
                {missionData.payment_status === "paid" ? (
                  <dl className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-500">Statut</dt>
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
                    {missionData.neya_fee !== null && (
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-500">Commission NEYAM</dt>
                        <dd className="font-medium text-slate-900">
                          {formatXaf(missionData.neya_fee)}
                        </dd>
                      </div>
                    )}
                    {missionData.worker_amount !== null && (
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-500">Part du professionnel</dt>
                        <dd className="font-medium text-slate-900">
                          {formatXaf(missionData.worker_amount)}
                        </dd>
                      </div>
                    )}
                  </dl>
                ) : (
                  <RecordPaymentForm
                    missionId={missionData.id}
                    suggestedAmount={missionData.quoted_amount}
                  />
                )}
              </CardContent>
            </Card>
          )}

          {missionData.worker && (
            <Card>
              <CardContent>
                <h2 className="mb-3 text-sm font-semibold text-slate-900">Messagerie</h2>
                <p className="mb-3 text-xs text-slate-500">
                  Consultez ou intervenez dans la conversation entre le client et le professionnel.
                </p>
                <ConversationLaunchButton
                  missionId={missionData.id}
                  basePath="/admin/messages"
                  label="Ouvrir la conversation"
                />
              </CardContent>
            </Card>
          )}

          {canCancel && (
            <Card>
              <CardContent>
                <h2 className="mb-3 text-sm font-semibold text-slate-900">Actions</h2>
                <CancelMissionButton missionId={missionData.id} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
