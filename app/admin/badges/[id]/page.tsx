import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { BadgeStatusBadge } from "@/components/ui/status-badge";
import { BadgeStatusForm } from "@/components/admin/badge-status-form";
import { BadgePhysicalStatusSelect } from "@/components/admin/badge-physical-status-select";
import { getInitials, formatDate } from "@/lib/utils";
import type { BadgeEvent, Profile, Worker, WorkerBadge } from "@/types";

export const metadata: Metadata = { title: "Détail du badge" };

interface BadgeWithWorker extends WorkerBadge {
  worker: Worker & { profile: Profile };
}

export default async function AdminBadgeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("worker_badges")
    .select("*, worker:workers(*, profile:profiles!workers_profile_id_fkey(*))")
    .eq("id", id)
    .single();

  if (!data) {
    notFound();
  }

  const badge = data as unknown as BadgeWithWorker;

  const { data: eventsData } = await supabase
    .from("badge_events")
    .select("*")
    .eq("badge_id", id)
    .order("created_at", { ascending: false });

  const events = (eventsData ?? []) as BadgeEvent[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
            {getInitials(badge.worker.profile.first_name, badge.worker.profile.last_name)}
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              {badge.worker.profile.first_name} {badge.worker.profile.last_name}
            </h1>
            <p className="text-sm text-slate-500">{badge.badge_number}</p>
          </div>
        </div>
        <BadgeStatusBadge status={badge.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardContent>
              <h2 className="mb-3 text-sm font-semibold text-slate-900">Historique</h2>
              {events.length === 0 ? (
                <p className="text-sm text-slate-500">Aucun événement.</p>
              ) : (
                <ul className="space-y-2">
                  {events.map((event) => (
                    <li key={event.id} className="text-sm">
                      <span className="font-medium text-slate-900">{event.action}</span>
                      {event.reason && <span className="text-slate-500"> — {event.reason}</span>}
                      <span className="ml-2 text-xs text-slate-400">{formatDate(event.created_at)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h2 className="mb-3 text-sm font-semibold text-slate-900">Carte physique</h2>
              <BadgePhysicalStatusSelect badgeId={badge.id} status={badge.physical_status} />
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardContent>
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Changer le statut</h2>
            <BadgeStatusForm badgeId={badge.id} currentStatus={badge.status} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
