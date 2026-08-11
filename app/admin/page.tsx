import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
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
    supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const stats = [
    { label: "Demandes à traiter", value: pendingRequestsCount ?? 0, href: "/admin/demandes" },
    { label: "Missions actives", value: activeMissionsCount ?? 0, href: "/admin/missions" },
    { label: "Candidatures en attente", value: pendingCount ?? 0, href: "/admin/candidatures" },
    { label: "Travailleurs vérifiés", value: verifiedCount ?? 0, href: "/admin/travailleurs" },
    { label: "Documents en attente", value: pendingDocumentsCount ?? 0, href: "/admin/documents" },
    { label: "Total travailleurs", value: workersCount ?? 0, href: "/admin/travailleurs" },
    { label: "Total clients", value: clientsCount ?? 0, href: "/admin/clients" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Bonjour, {profile.first_name || "administrateur"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">Vue d&apos;ensemble de la plateforme NEYA.</p>
      </div>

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
