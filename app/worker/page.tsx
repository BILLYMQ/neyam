import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { computeProfileCompletion } from "@/lib/workers/completion";
import { CompletionCard } from "@/components/worker/completion-card";
import { Card, CardContent } from "@/components/ui/card";
import { MissionStatusBadge, BadgeStatusBadge } from "@/components/ui/status-badge";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";
import type {
  Mission,
  Profile,
  ServiceRequest,
  Worker,
  WorkerBadge,
  WorkerDocument,
  WorkerSkill,
} from "@/types";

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

  const [{ data: skills }, { data: documents }, { data: badge }, { count: certificationCount }, { data: earnings }, { data: upcomingMissions }] =
    await Promise.all([
      supabase.from("worker_skills").select("*").eq("worker_id", worker.id),
      supabase.from("worker_documents").select("*").eq("worker_id", worker.id),
      supabase.from("worker_badges").select("*").eq("worker_id", worker.id).maybeSingle(),
      supabase.from("worker_certifications").select("id", { count: "exact", head: true }).eq("worker_id", worker.id).eq("status", "active"),
      supabase.from("worker_earnings").select("net_amount, status"),
      supabase
        .from("missions")
        .select("*, request:service_requests(*)")
        .eq("worker_id", worker.id)
        .in("status", ["assigned", "accepted", "on_the_way", "arrived", "working"])
        .order("assigned_at", { ascending: true })
        .limit(5),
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Bonjour, {profile.first_name || "travailleur"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Voici l&apos;état d&apos;avancement de votre profil professionnel NEYAM.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/worker/revenus">
          <Card className="h-full transition-shadow hover:shadow-md">
            <CardContent>
              <p className="text-xs font-medium text-slate-500">Solde disponible</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">{formatXaf(availableRevenue)}</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/worker/certifications">
          <Card className="h-full transition-shadow hover:shadow-md">
            <CardContent>
              <p className="text-xs font-medium text-slate-500">Certifications actives</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">{certificationCount}</p>
            </CardContent>
          </Card>
        </Link>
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
        <Link href="/worker/disponibilites">
          <Card className="h-full transition-shadow hover:shadow-md">
            <CardContent>
              <p className="text-xs font-medium text-slate-500">Missions à venir</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">{missions.length}</p>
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
                <p className="text-sm text-slate-500">Aucune mission à venir pour le moment.</p>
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
