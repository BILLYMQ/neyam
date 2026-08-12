"use client";

import { useState } from "react";
import Link from "next/link";
import { MapView } from "@/components/ui/map-view";
import { Button } from "@/components/ui/button";
import { CAMEROON_CITY_COORDINATES } from "@/lib/maps/provider";
import { MISSION_STATUS_LABELS } from "@/lib/constants";
import type { MapMarker } from "@/lib/maps/types";
import type { Mission, Profile, ServiceRequest, Worker } from "@/types";

interface MissionWithRelations extends Mission {
  request: ServiceRequest;
  worker: (Worker & { profile: Profile }) | null;
}

export function MissionsMapView({ missions }: { missions: MissionWithRelations[] }) {
  const [view, setView] = useState<"list" | "map">("list");

  const markers: MapMarker[] = missions
    .map((mission): MapMarker | null => {
      const request = mission.request;
      if (!request) return null;
      const coords =
        request.latitude != null && request.longitude != null
          ? { latitude: request.latitude, longitude: request.longitude }
          : request.city
            ? CAMEROON_CITY_COORDINATES[request.city]
            : null;
      if (!coords) return null;
      return {
        id: mission.id,
        label: request.title,
        description: `${MISSION_STATUS_LABELS[mission.status]} · ${mission.worker ? `${mission.worker.profile.first_name} ${mission.worker.profile.last_name}` : "Non affecté"}`,
        href: `/admin/missions/${mission.id}`,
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
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="divide-y divide-slate-100">
            {missions.map((mission) => (
              <Link
                key={mission.id}
                href={`/admin/missions/${mission.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{mission.request?.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {mission.worker
                      ? `${mission.worker.profile.first_name} ${mission.worker.profile.last_name}`
                      : "Non affecté"}{" "}
                    · {mission.request?.city || "Ville non renseignée"}
                  </p>
                </div>
                <span className="text-xs font-medium text-slate-500">{MISSION_STATUS_LABELS[mission.status]}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
