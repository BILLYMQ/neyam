/**
 * Couche d'abstraction cartographique — Phase 5.
 *
 * ============================================================
 * AUCUNE CLÉ D'API GOOGLE MAPS OU MAPBOX N'EST CONFIGURÉE.
 * ============================================================
 *
 * Même principe que lib/payments/providers.ts (Phase 3) : ce fichier fixe le
 * contrat que devra respecter un futur connecteur Google Maps ou Mapbox,
 * sans en simuler un. Tant qu'aucune clé n'est fournie via les variables
 * d'environnement ci-dessous, NEYAM utilise OpenStreetMap (fonds de carte
 * Leaflet + embed iframe), qui ne nécessite aucune clé et fonctionne
 * immédiatement.
 *
 * Pour activer Google Maps ou Mapbox plus tard :
 *   - Google Maps : définir NEXT_PUBLIC_GOOGLE_MAPS_API_KEY, puis remplacer
 *     l'implémentation de `components/ui/map-view.tsx` par
 *     `@vis.gl/react-google-maps` (ou équivalent) derrière ce même contrat
 *     `MapMarker[]` → JSX, pour que le reste de l'application n'ait rien à
 *     changer.
 *   - Mapbox : définir NEXT_PUBLIC_MAPBOX_TOKEN, puis utiliser
 *     `react-map-gl` derrière le même contrat.
 *
 * Le choix de fond de carte est un détail d'implémentation de
 * `components/ui/map-view.tsx` ; le reste du code (recherche, missions,
 * favoris...) ne manipule que des `MapMarker[]` et n'a jamais à savoir quel
 * fournisseur est actif.
 */

import type { Coordinates } from "./types";

export type MapProviderName = "osm" | "google" | "mapbox";

export function getActiveMapProvider(): MapProviderName {
  if (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) return "google";
  if (process.env.NEXT_PUBLIC_MAPBOX_TOKEN) return "mapbox";
  return "osm";
}

/**
 * URL d'embed OpenStreetMap pour un point unique (aucune clé requise).
 * Utilisé pour les affichages simples (position d'une mission, document
 * imprimable) où une carte interactive complète (Leaflet) est superflue.
 */
export function getOsmSingleMarkerEmbedUrl(
  latitude: number,
  longitude: number,
  spanDegrees = 0.01,
): string {
  const bbox = [
    longitude - spanDegrees,
    latitude - spanDegrees,
    longitude + spanDegrees,
    latitude + spanDegrees,
  ].join("%2C");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&marker=${latitude}%2C${longitude}&layer=mapnik`;
}

/** Villes camerounaises courantes avec coordonnées approximatives — utilisé comme repli quand aucune position GPS n'est disponible. */
export const CAMEROON_CITY_COORDINATES: Record<string, Coordinates> = {
  Douala: { latitude: 4.0511, longitude: 9.7679 },
  Yaoundé: { latitude: 3.848, longitude: 11.5021 },
  Bafoussam: { latitude: 5.4737, longitude: 10.4176 },
  Bamenda: { latitude: 5.9631, longitude: 10.1591 },
  Garoua: { latitude: 9.3265, longitude: 13.3958 },
  Maroua: { latitude: 10.591, longitude: 14.3159 },
  Ngaoundéré: { latitude: 7.3167, longitude: 13.5833 },
  Bertoua: { latitude: 4.5771, longitude: 13.6846 },
  Ebolowa: { latitude: 2.9, longitude: 11.15 },
  Buea: { latitude: 4.1559, longitude: 9.2438 },
};
