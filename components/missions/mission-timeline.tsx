import { eventLabel } from "@/lib/missions/events";
import { formatDate } from "@/lib/utils";
import type { MissionEvent } from "@/types";

export function MissionTimeline({ events }: { events: MissionEvent[] }) {
  if (events.length === 0) {
    return <p className="text-sm text-slate-500">Aucun événement pour le moment.</p>;
  }

  return (
    <ol className="space-y-4">
      {events.map((event, index) => (
        <li key={event.id} className="relative flex gap-3 pl-1">
          <div className="flex flex-col items-center">
            <span
              className={
                index === 0
                  ? "h-2.5 w-2.5 flex-none rounded-full bg-brand-600"
                  : "h-2.5 w-2.5 flex-none rounded-full bg-slate-300"
              }
            />
            {index < events.length - 1 && <span className="mt-1 w-px flex-1 bg-slate-200" />}
          </div>
          <div className="pb-4">
            <p className="text-sm font-medium text-slate-900">{eventLabel(event.event_type)}</p>
            <p className="mt-0.5 text-xs text-slate-500">{formatDate(event.created_at)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
