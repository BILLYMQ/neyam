export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface MapMarker extends Coordinates {
  id: string;
  label: string;
  description?: string;
  href?: string;
}
