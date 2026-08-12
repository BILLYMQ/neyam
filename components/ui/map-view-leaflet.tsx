"use client";

import "leaflet/dist/leaflet.css";
import { Icon } from "leaflet";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import Link from "next/link";
import type { MapMarker } from "@/lib/maps/types";

const markerIcon = new Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export interface MapViewLeafletProps {
  markers: MapMarker[];
  center: { latitude: number; longitude: number };
  zoom?: number;
  heightClassName?: string;
}

export function MapViewLeaflet({ markers, center, zoom = 12, heightClassName = "h-96" }: MapViewLeafletProps) {
  return (
    <div className={`${heightClassName} w-full overflow-hidden rounded-xl border border-slate-200`}>
      <MapContainer
        center={[center.latitude, center.longitude]}
        zoom={zoom}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {markers.map((marker) => (
          <Marker key={marker.id} position={[marker.latitude, marker.longitude]} icon={markerIcon}>
            <Popup>
              <p className="font-semibold">{marker.label}</p>
              {marker.description ? <p className="text-xs text-slate-600">{marker.description}</p> : null}
              {marker.href ? (
                <Link href={marker.href} className="text-xs font-medium text-brand-600 underline">
                  Voir le détail
                </Link>
              ) : null}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
