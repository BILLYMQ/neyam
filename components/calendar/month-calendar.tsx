import Link from "next/link";
import { cn } from "@/lib/utils";

export interface CalendarEvent {
  date: string;
  label: string;
  href: string;
  colorClass?: string;
}

export interface MonthCalendarProps {
  year: number;
  month: number;
  events: CalendarEvent[];
  prevHref: string;
  nextHref: string;
  todayIso: string;
}

const WEEKDAY_HEADERS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

function toIsoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function MonthCalendar({ year, month, events, prevHref, nextHref, todayIso }: MonthCalendarProps) {
  const firstOfMonth = new Date(Date.UTC(year, month, 1));
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const firstWeekday = (firstOfMonth.getUTCDay() + 6) % 7; // 0 = lundi

  const eventsByDate = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const list = eventsByDate.get(event.date) ?? [];
    list.push(event);
    eventsByDate.set(event.date, list);
  }

  const cells: Array<{ day: number; iso: string } | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => ({ day: i + 1, iso: toIsoDate(year, month, i + 1) })),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const monthLabel = new Date(Date.UTC(year, month, 1)).toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <Link href={prevHref} className="rounded-lg border border-slate-200 px-2.5 py-1 text-sm text-slate-600 hover:bg-slate-50">
          &larr;
        </Link>
        <p className="text-sm font-semibold capitalize text-slate-900">{monthLabel}</p>
        <Link href={nextHref} className="rounded-lg border border-slate-200 px-2.5 py-1 text-sm text-slate-600 hover:bg-slate-50">
          &rarr;
        </Link>
      </div>

      <div className="grid grid-cols-7 border-b border-slate-100 text-center text-[11px] font-medium uppercase text-slate-400">
        {WEEKDAY_HEADERS.map((label) => (
          <div key={label} className="py-2">
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {cells.map((cell, index) => {
          if (!cell) {
            return <div key={`empty-${index}`} className="min-h-24 border-b border-r border-slate-50" />;
          }
          const dayEvents = eventsByDate.get(cell.iso) ?? [];
          const isToday = cell.iso === todayIso;
          return (
            <div key={cell.iso} className="min-h-24 border-b border-r border-slate-50 p-1.5">
              <p
                className={cn(
                  "mb-1 inline-flex h-5 w-5 items-center justify-center rounded-full text-xs",
                  isToday ? "bg-brand-600 font-semibold text-white" : "text-slate-500",
                )}
              >
                {cell.day}
              </p>
              <div className="space-y-1">
                {dayEvents.slice(0, 3).map((event, i) => (
                  <Link
                    key={i}
                    href={event.href}
                    className={cn(
                      "block truncate rounded px-1.5 py-0.5 text-[11px] font-medium",
                      event.colorClass ?? "bg-brand-50 text-brand-700",
                    )}
                    title={event.label}
                  >
                    {event.label}
                  </Link>
                ))}
                {dayEvents.length > 3 && (
                  <p className="px-1.5 text-[10px] text-slate-400">+{dayEvents.length - 3} autre(s)</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
