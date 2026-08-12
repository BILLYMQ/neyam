"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export interface GeolocationPickerProps {
  onLocate: (coords: { latitude: number; longitude: number }) => void;
  className?: string;
}

/**
 * Bouton « Utiliser ma position actuelle » — utilise l'API Geolocation du
 * navigateur. Se dégrade proprement : si le GPS est indisponible, refusé, ou
 * absent du terminal (desktop sans capteur, permission refusée), un message
 * explicite invite à renseigner la position manuellement. Le formulaire
 * parent reste utilisable dans tous les cas ("fonctionne même sans GPS").
 */
export function GeolocationPicker({ onLocate, className }: GeolocationPickerProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleClick() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("error");
      setErrorMessage("La géolocalisation n'est pas disponible sur cet appareil. Renseignez votre position manuellement.");
      return;
    }

    setStatus("loading");
    setErrorMessage(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setStatus("idle");
        onLocate({ latitude: position.coords.latitude, longitude: position.coords.longitude });
      },
      () => {
        setStatus("error");
        setErrorMessage("Position indisponible ou accès refusé. Vous pouvez renseigner votre position manuellement.");
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  return (
    <div className={className}>
      <Button type="button" variant="outline" onClick={handleClick} disabled={status === "loading"}>
        {status === "loading" ? "Localisation en cours…" : "Utiliser ma position actuelle"}
      </Button>
      {status === "error" && errorMessage ? (
        <p className="mt-2 text-xs text-amber-600">{errorMessage}</p>
      ) : null}
    </div>
  );
}
