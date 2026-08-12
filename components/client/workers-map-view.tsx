"use client";

import { useState } from "react";
import { MapView } from "@/components/ui/map-view";
import { WorkerSearchResults } from "@/components/client/worker-search-results";
import { Button } from "@/components/ui/button";
import { CAMEROON_CITY_COORDINATES } from "@/lib/maps/provider";
import type { MapMarker } from "@/lib/maps/types";
import type { WorkerSearchResult } from "@/types";

export function WorkersMapView({
  results,
  favoriteWorkerIds,
}: {
  results: WorkerSearchResult[];
  favoriteWorkerIds: Set<string>;
}) {
  const [view, setView] = useState<"list" | "map">("list");

  const markers: MapMarker[] = results
    .map((worker): MapMarker | null => {
      const coords = worker.city ? CAMEROON_CITY_COORDINATES[worker.city] : null;
      if (!coords) return null;
      return {
        id: worker.worker_id,
        label: `${worker.first_name} ${worker.last_name}`,
        description: worker.professional_title || worker.primary_skill_name || undefined,
        href: `/client/professionnels/${worker.worker_id}`,
        ...coords,
      };
    })
    .filter((m): m is MapMarker => m !== null);

  return (
    <div className="space-y-3">
      <div className="flex justify-end gap-2">
        <Button type="button" variant={view === "list" ? "primary" : "outline"} size="sm" onClick={() => setView("list")}>
          Liste
        </Button>
        <Button type="button" variant={view === "map" ? "primary" : "outline"} size="sm" onClick={() => setView("map")}>
          Carte
        </Button>
      </div>

      {view === "map" ? (
        <MapView markers={markers} heightClassName="h-[28rem]" />
      ) : (
        <WorkerSearchResults results={results} favoriteWorkerIds={favoriteWorkerIds} />
      )}
    </div>
  );
}
