"use client";

import { useEffect, useRef, useState } from "react";
import { startLocationShareAction, updateLocationShareAction, stopLocationShareAction } from "@/lib/actions/location";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

const UPDATE_INTERVAL_MS = 20_000;

export function LocationShareToggle({ missionId }: { missionId: string }) {
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const watchIdRef = useRef<number | null>(null);
  const lastSentRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== "undefined") {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  function handleStart() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("La géolocalisation n'est pas disponible sur cet appareil.");
      return;
    }

    setPending(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const result = await startLocationShareAction(
          missionId,
          position.coords.latitude,
          position.coords.longitude,
        );
        setPending(false);
        if (!result.success) {
          setError(result.error);
          return;
        }
        setSharing(true);
        lastSentRef.current = Date.now();

        watchIdRef.current = navigator.geolocation.watchPosition(
          (pos) => {
            const now = Date.now();
            if (now - lastSentRef.current < UPDATE_INTERVAL_MS) return;
            lastSentRef.current = now;
            void updateLocationShareAction(missionId, pos.coords.latitude, pos.coords.longitude);
          },
          () => {
            /* Erreurs de mise à jour silencieuses : le partage reste actif jusqu'à expiration ou arrêt manuel. */
          },
          { enableHighAccuracy: true, maximumAge: 15_000 },
        );
      },
      () => {
        setPending(false);
        setError("Position indisponible ou accès refusé. Impossible de démarrer le partage.");
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  async function handleStop() {
    setPending(true);
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    const result = await stopLocationShareAction(missionId);
    setPending(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setSharing(false);
  }

  return (
    <div>
      <p className="mb-2 text-xs text-slate-500">
        Partagez votre position pour que le client suive votre trajet jusqu&apos;à la mission. Vous pouvez
        l&apos;arrêter à tout moment ; la position n&apos;est jamais conservée au-delà de 30 minutes.
      </p>
      <Button
        type="button"
        variant={sharing ? "danger" : "primary"}
        onClick={sharing ? handleStop : handleStart}
        disabled={pending}
      >
        {pending ? "…" : sharing ? "Arrêter le partage de position" : "Partager ma position"}
      </Button>
      {error && (
        <div className="mt-2">
          <Alert variant="error">{error}</Alert>
        </div>
      )}
    </div>
  );
}
