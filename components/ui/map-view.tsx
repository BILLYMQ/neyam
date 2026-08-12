"use client";

import dynamic from "next/dynamic";
import type { MapMarker } from "@/lib/maps/types";
import { CAMEROON_CITY_COORDINATES } from "@/lib/maps/provider";

const MapViewLeaflet = dynamic(() => import("./map-view-leaflet").then((m) => m.MapViewLeaflet), {
  ssr: false,
  loading: () => <div className="h-96 w-full animate-pulse rounded-xl bg-slate-100" />,
});

export interface MapViewProps {
  markers: MapMarker[];
  /** Ville de repli utilisée pour centrer la carte quand `markers` est vide. */
  fallbackCity?: string;
  heightClassName?: string;
}

/**
 * Carte interactive multi-marqueurs (OpenStreetMap via Leaflet, aucune clé
 * requise — voir lib/maps/provider.ts). Fonctionne même sans position GPS de
 * l'utilisateur : le centrage se replie sur une ville camerounaise connue,
 * ou sur Douala par défaut.
 */
export function MapView({ markers, fallbackCity = "Douala", heightClassName }: MapViewProps) {
  const center =
    markers[0] ??
    CAMEROON_CITY_COORDINATES[fallbackCity] ??
    CAMEROON_CITY_COORDINATES.Douala;

  if (markers.length === 0) {
    return (
      <div className={`${heightClassName ?? "h-96"} flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center`}>
        <p className="text-sm font-medium text-slate-600">Aucune position à afficher pour le moment.</p>
        <p className="text-xs text-slate-400">La carte s&apos;affichera dès que des positions seront disponibles.</p>
      </div>
    );
  }

  return <MapViewLeaflet markers={markers} center={center} heightClassName={heightClassName} />;
}
