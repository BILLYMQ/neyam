"use client";

import { useTransition } from "react";
import { removeAvailabilitySlotAction } from "@/lib/actions/availability";
import { Button } from "@/components/ui/button";
import { WEEKDAY_LABELS } from "@/lib/constants";
import type { AvailabilitySlot } from "@/types";

export function AvailabilitySlotRow({ slot }: { slot: AvailabilitySlot }) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      await removeAvailabilitySlotAction(slot.id);
    });
  }

  return (
    <div className="flex items-center justify-between border-b border-slate-100 py-3 last:border-0">
      <div className="text-sm">
        <span className="font-medium text-slate-900">{WEEKDAY_LABELS[slot.weekday]}</span>
        <span className="ml-2 text-slate-500">
          {slot.start_time.slice(0, 5)} – {slot.end_time.slice(0, 5)}
        </span>
      </div>
      <Button variant="ghost" size="sm" onClick={handleDelete} disabled={isPending}>
        {isPending ? "..." : "Supprimer"}
      </Button>
    </div>
  );
}
