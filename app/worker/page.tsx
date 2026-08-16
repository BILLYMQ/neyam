import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { computeProfileCompletion } from "@/lib/workers/completion";
import { CompletionCard } from "@/components/worker/completion-card";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { MissionStatusBadge, BadgeStatusBadge } from "@/components/ui/status-badge";
import { QuickAvailabilityToggle } from "@/components/worker/quick-availability-toggle";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { WORKER_PRESENCE_LABELS } from "@/lib/constants";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";
import type {
  Mission,
  Profile,
  ServiceRequest,
  Worker,
  WorkerBadge,
  WorkerDocument,
  WorkerPresenceStatus,
  WorkerSkill,
} from "@/types";

const WORKER_QUICK_ACTIONS = [
  { label: "Voir mes missions", href: "/worker/missions", icon: "missions" },
  { label: "Mes revenus", href: "/worker/revenus", icon: "revenue" },
  { label: "Mes formations", href: "/worker/formations", icon: "academy" },
  { label: "Mon badge", href: "/worker/badge", icon: "badge" },
] as const;

interface MissionWithRequest extends Mission {
  request: ServiceRequest;
}

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function WorkerDashboardPage() {
  const profile = await requireRole("worker", "/worker");
  const supabase = await createClient();

  const { data: worker } = await supabase
    .from("workers")
    .select("*")
    .eq("profile_id", profile.id)
    .single();

  if (!worker) {
    return (
      <Card>
        <CardContent>Profil travailleur introuvable.</CardContent>
      </Card>
    );
  }

  const [
    { data: skills },
    { data: documents },
    { data: badge },
    { data: earnings },
    { data: upcomingMissions },
    { data: presence },
    { data: ratingStats },
    { count: missionsToday },
  ] = await Promise.all([
    supabase.from("worker_skills").select("*").eq("worker_id", worker.id),
    supabase.from("worker_documents").select("*").eq("worker_id", worker.id),
    supabase.from("worker_badges").select("*").eq("worker_id", worker.id).maybeSingle(),
    supabase.from("worker_earnings").select("net_amount, status"),
    supabase
      .from("missions")
      .select("*, request:service_requests(*)")
      .eq("worker_id", worker.id)
      .in("status", ["assigned", "accepted", "on_the_way", "arrived", "working"])
      .order("assigned_at", { ascending: true })
      .limit(5),
    supabase.from("worker_presence").select("status").eq("worker_id", worker.id).maybeSingle(),
    supabase.rpc("worker_rating_stats", { p_worker_id: worker.id }),
    supabase
      .from("missions")
      .select("id", { count: "exact", head: true })
      .eq("worker_id", worker.id)
      .eq("status", "working"),
  ]);

  const completion = computeProfileCompletion({
    profile: profile as Profile,
    worker: worker as Worker,
    skills: (skills ?? []) as WorkerSkill[],
    documents: (documents ?? []) as WorkerDocument[],
  });

  const availableRevenue = ((earnings ?? []) as { net_amount: number; status: string }[])
    .filter((e) => e.status === "available")
    .reduce((sum, e) => sum + e.net_amount, 0);
  const badgeData = badge as WorkerBadge | null;
  const missions = (upcomingMissions ?? []) as unknown as MissionWithRequest[];
  const presenceStatus = (presence?.status as WorkerPresenceStatus | undefined) ?? "unavailable";
  const rating = ratingStats?.[0] as { avg_rating: number | null; review_count: number } | undefined;

  const subtext =
    (missionsToday ?? 0) > 0
      ? `Vous avez ${missionsToday} mission${(missionsToday ?? 0) > 1 ? "s" : ""} en cours aujourd'hui.`
      : presenceStatus === "available_now"
        ? "Vous êtes disponible : vous pouvez recevoir de nouvelles opportunités."
        : "Activez votre disponibilité pour recevoir de nouvelles opportunités.";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Bonjour, {profile.first_name || "travailleur"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{subtext}</p>
        </div>
        <QuickAvailabilityToggle currentStatus={presenceStatus} />
      </div>

      <QuickActions actions={WORKER_QUICK_ACTIONS} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="h-full">
          <CardContent>
            <p className="text-xs font-medium text-slate-500">Disponibilité</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{WORKER_PRESENCE_LABELS[presenceStatus]}</p>
          </CardContent>
        </Card>
        <Link href="/worker/revenus">
          <Card className="h-full transition-shadow hover:shadow-md">
            <CardContent>
              <p className="text-xs font-medium text-slate-500">Solde disponible</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">{formatXaf(availableRevenue)}</p>
            </CardContent>
          </Card>
        </Link>
        <Card className="h-full">
          <CardContent>
            <p className="text-xs font-medium text-slate-500">Note moyenne</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {rating?.review_count ? `★ ${(rating.avg_rating ?? 0).toFixed(1)}` : "—"}
            </p>
            {rating?.review_count ? (
              <p className="text-xs text-slate-400">{rating.review_count} avis</p>
            ) : null}
          </CardContent>
        </Card>
        <Card className="h-full">
          <CardContent>
            <p className="text-xs font-medium text-slate-500">Missions aujourd&apos;hui</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">{missionsToday ?? 0}</p>
          </CardContent>
        </Card>
        <Link href="/worker/badge">
          <Card className="h-full transition-shadow hover:shadow-md">
            <CardContent>
              <p className="text-xs font-medium text-slate-500">Badge professionnel</p>
              <div className="mt-1.5">
                {badgeData ? <BadgeStatusBadge status={badgeData.status} /> : <span className="text-sm text-slate-400">Aucun</span>}
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <CompletionCard completion={completion} verificationStatus={worker.verification_status} />

          <Card>
            <CardContent>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Prochaines missions</h2>
                <Link href="/worker/calendrier" className="text-xs font-medium text-brand-600 hover:underline">
                  Voir le calendrier
                </Link>
              </div>
              {missions.length === 0 ? (
                <EmptyState
                  title="Vous n'avez aucune mission pour le moment."
                  description={
                    presenceStatus === "available_now"
                      ? "Vous êtes disponible : les nouvelles opportunités apparaîtront ici."
                      : "Activez votre disponibilité pour recevoir de nouvelles opportunités."
                  }
                  action={
                    presenceStatus !== "available_now" ? (
                      <QuickAvailabilityToggle currentStatus={presenceStatus} />
                    ) : undefined
                  }
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {missions.map((mission) => (
                    <Link
                      key={mission.id}
                      href={`/worker/missions/${mission.id}`}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 hover:opacity-80"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">{mission.request?.title}</p>
                        <p className="text-xs text-slate-500">
                          {mission.request?.city || "Ville non renseignée"} · {formatDate(mission.assigned_at)}
                        </p>
                      </div>
                      <MissionStatusBadge status={mission.status} />
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Prochaines étapes</h2>
            <p className="mt-2 text-sm text-slate-600">
              Complétez votre profil, ajoutez vos compétences et vos documents, puis
              soumettez votre candidature pour être vérifié par l&apos;équipe NEYAM.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
