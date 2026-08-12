"use client";

import { useEffect, useState } from "react";
import { getMissionLocationAction } from "@/lib/actions/location";
import { MapView } from "@/components/ui/map-view";
import type { MapMarker } from "@/lib/maps/types";

const POLL_INTERVAL_MS = 15_000;

export function MissionLocationMap({ missionId, workerName }: { missionId: string; workerName: string }) {
  const [marker, setMarker] = useState<MapMarker | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      const result = await getMissionLocationAction(missionId);
      if (cancelled) return;
      setChecked(true);
      if (result.success && result.data) {
        setMarker({
          id: missionId,
          label: workerName,
          description: `Mise à jour ${new Date(result.data.updated_at).toLocaleTimeString("fr-FR")}`,
          latitude: result.data.latitude,
          longitude: result.data.longitude,
        });
      } else {
        setMarker(null);
      }
    }

    poll();
    const interval = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [missionId, workerName]);

  if (!checked) {
    return <div className="h-64 w-full animate-pulse rounded-xl bg-slate-100" />;
  }

  if (!marker) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
        {workerName} ne partage pas sa position pour le moment.
      </p>
    );
  }

  return <MapView markers={[marker]} heightClassName="h-64" />;
}
