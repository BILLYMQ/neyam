import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { MonthCalendar, type CalendarEvent } from "@/components/calendar/month-calendar";
import type { Mission, MissionStatus, ServiceRequest } from "@/types";

export const metadata: Metadata = { title: "Calendrier" };

interface MissionWithRequest extends Mission {
  request: ServiceRequest;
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
  return `/client/calendrier?mois=${normalizedYear}-${String(normalizedMonth + 1).padStart(2, "0")}`;
}

export default async function ClientCalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ mois?: string }>;
}) {
  const profile = await requireRole("client", "/client/calendrier");
  const { mois } = await searchParams;
  const { year, month } = parseMonth(mois);
  const supabase = await createClient();

  const { data } = await supabase
    .from("missions")
    .select("*, request:service_requests!inner(*)")
    .eq("request.client_id", profile.id);

  const missions = (data ?? []) as unknown as MissionWithRequest[];

  const events: CalendarEvent[] = missions.map((mission) => {
    const date = mission.request?.preferred_date ?? mission.assigned_at.slice(0, 10);
    return {
      date,
      label: mission.request?.title ?? "Mission",
      href: `/client/demandes/${mission.request_id}`,
      colorClass: STATUS_COLORS[mission.status],
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Calendrier</h1>
        <p className="mt-1 text-sm text-slate-500">Vos interventions et rendez-vous, par date prévue.</p>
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
