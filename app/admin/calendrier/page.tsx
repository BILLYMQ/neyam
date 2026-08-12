import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { MonthCalendar, type CalendarEvent } from "@/components/calendar/month-calendar";
import type { Mission, MissionStatus, Profile, ServiceRequest, Worker } from "@/types";

export const metadata: Metadata = { title: "Calendrier" };

interface MissionWithRelations extends Mission {
  request: ServiceRequest;
  worker: (Worker & { profile: Profile }) | null;
}

const STATUS_COLORS: Partial<Record<MissionStatus, string>> = {
  assigned: "bg-amber-50 text-amber-700",
  accepted: "bg-brand-50 text-brand-700",
  on_the_way: "bg-brand-50 text-brand-700",
  arrived: "bg-brand-50 text-brand-700",
  working: "bg-brand-50 text-brand-700",
  completed: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-slate-100 text-slate-500",
  declined: "bg-slate-100 text-slate-500",
  disputed: "bg-red-50 text-red-700",
};

function parseMonth(mois: string | undefined): { year: number; month: number } {
  const now = new Date();
  if (mois && /^\d{4}-\d{2}$/.test(mois)) {
    const [y, m] = mois.split("-").map(Number);
    return { year: y, month: m - 1 };
  }
  return { year: now.getUTCFullYear(), month: now.getUTCMonth() };
}

function monthHref(year: number, month: number): string {
  const normalizedMonth = ((month % 12) + 12) % 12;
  const normalizedYear = year + Math.floor(month / 12);
  return `/admin/calendrier?mois=${normalizedYear}-${String(normalizedMonth + 1).padStart(2, "0")}`;
}

export default async function AdminCalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ mois?: string }>;
}) {
  await requireAdmin();
  const { mois } = await searchParams;
  const { year, month } = parseMonth(mois);
  const supabase = await createClient();

  const { data } = await supabase
    .from("missions")
    .select("*, request:service_requests(*), worker:workers(*, profile:profiles!workers_profile_id_fkey(*))");

  const missions = (data ?? []) as unknown as MissionWithRelations[];

  const events: CalendarEvent[] = missions.map((mission) => {
    const date = mission.request?.preferred_date ?? mission.assigned_at.slice(0, 10);
    const workerName = mission.worker ? `${mission.worker.profile.first_name} ${mission.worker.profile.last_name}` : "Non affecté";
    return {
      date,
      label: `${mission.request?.title ?? "Mission"} · ${workerName}`,
      href: `/admin/missions/${mission.id}`,
      colorClass: STATUS_COLORS[mission.status],
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Calendrier</h1>
        <p className="mt-1 text-sm text-slate-500">Planning général des missions sur la plateforme.</p>
      </div>

      <MonthCalendar
        year={year}
        month={month}
        events={events}
        prevHref={monthHref(year, month - 1)}
        nextHref={monthHref(year, month + 1)}
        todayIso={new Date().toISOString().slice(0, 10)}
      />
    </div>
  );
}
