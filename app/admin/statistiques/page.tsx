import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { BarChart } from "@/components/admin/charts/bar-chart";
import { TrendLineChart } from "@/components/admin/charts/trend-line-chart";
import { MISSION_STATUS_LABELS } from "@/lib/constants";
import { formatXaf } from "@/lib/finance/commission";
import type { MissionStatus } from "@/types";

export const metadata: Metadata = { title: "Statistiques" };

const MONTHS_BACK = 6;

function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

function monthLabel(key: string): string {
  const [year, month] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("fr-FR", { month: "short" });
}

function lastNMonthKeys(n: number): string[] {
  const now = new Date();
  const keys: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    keys.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`);
  }
  return keys;
}

export default async function AdminStatisticsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: missions }, { data: categories }] = await Promise.all([
    supabase
      .from("missions")
      .select("status, assigned_at, completed_at, neya_fee, payment_status, request:service_requests(city, category_id)"),
    supabase.from("service_categories").select("id, name"),
  ]);

  type MissionRow = {
    status: MissionStatus;
    assigned_at: string;
    completed_at: string | null;
    neya_fee: number | null;
    payment_status: string;
    request: { city: string | null; category_id: string | null } | null;
  };

  const rows = (missions ?? []) as unknown as MissionRow[];
  const categoryNames = new Map((categories ?? []).map((c) => [c.id, c.name]));
  const months = lastNMonthKeys(MONTHS_BACK);

  const revenueByMonth = new Map(months.map((m) => [m, 0]));
  const missionsByMonth = new Map(months.map((m) => [m, 0]));
  const missionsByStatus = new Map<string, number>();
  const missionsByCity = new Map<string, number>();
  const missionsByCategory = new Map<string, number>();

  for (const row of rows) {
    const assignedMonth = monthKey(row.assigned_at);
    if (missionsByMonth.has(assignedMonth)) {
      missionsByMonth.set(assignedMonth, (missionsByMonth.get(assignedMonth) ?? 0) + 1);
    }

    if (row.payment_status === "paid" && row.completed_at) {
      const paidMonth = monthKey(row.completed_at);
      if (revenueByMonth.has(paidMonth)) {
        revenueByMonth.set(paidMonth, (revenueByMonth.get(paidMonth) ?? 0) + (row.neya_fee ?? 0));
      }
    }

    const statusLabel = MISSION_STATUS_LABELS[row.status] ?? row.status;
    missionsByStatus.set(statusLabel, (missionsByStatus.get(statusLabel) ?? 0) + 1);

    const city = row.request?.city ?? "Non renseignée";
    missionsByCity.set(city, (missionsByCity.get(city) ?? 0) + 1);

    const categoryName = row.request?.category_id ? categoryNames.get(row.request.category_id) : null;
    const categoryLabel = categoryName ?? "Non catégorisée";
    missionsByCategory.set(categoryLabel, (missionsByCategory.get(categoryLabel) ?? 0) + 1);
  }

  const revenueTrend = months.map((m) => ({ label: monthLabel(m), value: revenueByMonth.get(m) ?? 0 }));
  const missionsTrend = months.map((m) => ({ label: monthLabel(m), value: missionsByMonth.get(m) ?? 0 }));

  const topCities = [...missionsByCity.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([label, value]) => ({ label, value }));

  const topCategories = [...missionsByCategory.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([label, value]) => ({ label, value }));

  const statusBreakdown = [...missionsByStatus.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([label, value]) => ({ label, value }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Statistiques</h1>
        <p className="mt-1 text-sm text-slate-500">
          Vue décisionnelle : revenus, missions, catégories et villes sur les {MONTHS_BACK} derniers mois.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent>
            <h2 className="mb-4 text-sm font-semibold text-slate-900">Revenus (commissions perçues)</h2>
            <TrendLineChart data={revenueTrend} valueFormatter={formatXaf} />
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="mb-4 text-sm font-semibold text-slate-900">Missions créées</h2>
            <TrendLineChart data={missionsTrend} />
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="mb-4 text-sm font-semibold text-slate-900">Missions par statut</h2>
            <BarChart data={statusBreakdown} />
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="mb-4 text-sm font-semibold text-slate-900">Missions par catégorie</h2>
            <BarChart data={topCategories} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardContent>
            <h2 className="mb-4 text-sm font-semibold text-slate-900">Missions par ville</h2>
            <BarChart data={topCities} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
