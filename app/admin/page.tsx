import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Tableau de bord admin" };

export default async function AdminDashboardPage() {
  const profile = await requireAdmin();
  const supabase = await createClient();

  const [
    { count: pendingCount },
    { count: verifiedCount },
    { count: workersCount },
    { count: clientsCount },
    { count: pendingDocumentsCount },
    { count: pendingRequestsCount },
    { count: activeMissionsCount },
    { count: activeBadgesCount },
    { count: activeCertificationsCount },
    { count: openDisputesCount },
    { count: activeTrainingsCount },
    { count: pendingCompaniesCount },
    { count: publishedJobsCount },
    { count: newApplicationsCount },
    { count: openJobReportsCount },
    { data: paidMissions },
    { data: recentLogs },
  ] = await Promise.all([
    supabase
      .from("workers")
      .select("id", { count: "exact", head: true })
      .eq("verification_status", "pending"),
    supabase
      .from("workers")
      .select("id", { count: "exact", head: true })
      .eq("verification_status", "verified"),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "worker"),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "client"),
    supabase
      .from("worker_documents")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("service_requests")
      .select("id", { count: "exact", head: true })
      .in("status", ["submitted", "reviewing"]),
    supabase
      .from("missions")
      .select("id", { count: "exact", head: true })
      .in("status", ["assigned", "accepted", "on_the_way", "arrived", "working"]),
    supabase.from("worker_badges").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase
      .from("worker_certifications")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    supabase
      .from("disputes")
      .select("id", { count: "exact", head: true })
      .in("status", ["open", "reviewing"]),
    supabase
      .from("training_enrollments")
      .select("id", { count: "exact", head: true })
      .in("status", ["enrolled", "in_progress"]),
    supabase.from("companies").select("id", { count: "exact", head: true }).eq("verification_status", "pending"),
    supabase.from("job_posts").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("job_applications").select("id", { count: "exact", head: true }).eq("status", "submitted"),
    supabase.from("job_reports").select("id", { count: "exact", head: true }).in("status", ["open", "reviewing"]),
    supabase.from("missions").select("neya_fee").eq("payment_status", "paid"),
    supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const totalRevenue = ((paidMissions ?? []) as { neya_fee: number | null }[]).reduce(
    (sum, m) => sum + (m.neya_fee ?? 0),
    0,
  );

  const stats = [
    { label: "Demandes à traiter", value: pendingRequestsCount ?? 0, href: "/admin/demandes" },
    { label: "Missions actives", value: activeMissionsCount ?? 0, href: "/admin/missions" },
    { label: "Candidatures en attente", value: pendingCount ?? 0, href: "/admin/candidatures" },
    { label: "Travailleurs vérifiés", value: verifiedCount ?? 0, href: "/admin/travailleurs" },
    { label: "Documents en attente", value: pendingDocumentsCount ?? 0, href: "/admin/documents" },
    { label: "Total travailleurs", value: workersCount ?? 0, href: "/admin/travailleurs" },
    { label: "Total clients", value: clientsCount ?? 0, href: "/admin/clients" },
    { label: "Litiges ouverts", value: openDisputesCount ?? 0, href: "/admin/incidents" },
    { label: "Badges actifs", value: activeBadgesCount ?? 0, href: "/admin/badges" },
    { label: "Certifications actives", value: activeCertificationsCount ?? 0, href: "/admin/certifications" },
    { label: "Formations en cours", value: activeTrainingsCount ?? 0, href: "/admin/formations" },
    { label: "Entreprises à vérifier", value: pendingCompaniesCount ?? 0, href: "/admin/entreprises" },
    { label: "Offres publiées", value: publishedJobsCount ?? 0, href: "/admin/offres-emploi" },
    { label: "Nouvelles candidatures", value: newApplicationsCount ?? 0, href: "/admin/candidatures-emploi" },
    { label: "Signalements emploi ouverts", value: openJobReportsCount ?? 0, href: "/admin/signalements-emploi" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Bonjour, {profile.first_name || "administrateur"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">Vue d&apos;ensemble de la plateforme NEYAM.</p>
        </div>
        <Link href="/admin/statistiques" className="text-sm font-medium text-brand-600 hover:underline">
          Voir les statistiques détaillées →
        </Link>
      </div>

      <Link href="/admin/revenus">
        <Card className="transition-shadow hover:shadow-md">
          <CardContent>
            <p className="text-xs font-medium text-slate-500">Revenu total (commissions perçues)</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{formatXaf(totalRevenue)}</p>
          </CardContent>
        </Card>
      </Link>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardContent>
                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                <p className="mt-1 text-xs font-medium text-slate-500">{stat.label}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardContent>
          <h2 className="text-sm font-semibold text-slate-900">Activité administrative récente</h2>
          {!recentLogs || recentLogs.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">Aucune action enregistrée pour le moment.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {recentLogs.map((log) => (
                <li key={log.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <span className="text-slate-700">{log.action}</span>
                  <span className="text-xs text-slate-400">{formatDate(log.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
