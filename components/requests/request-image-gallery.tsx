"use client";

import { useState, useTransition } from "react";
import { getSignedRequestImageUrlAction } from "@/lib/actions/service-requests";
import { Button } from "@/components/ui/button";
import type { ServiceRequestImage } from "@/types";

function ImageThumb({ image }: { image: ServiceRequestImage }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleView() {
    setError(null);
    startTransition(async () => {
      const result = await getSignedRequestImageUrlAction(image.id);
      if (result.success) {
        window.open(result.data, "_blank", "noopener,noreferrer");
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div>
      <Button variant="outline" size="sm" onClick={handleView} disabled={isPending}>
        {isPending ? "..." : "Voir la photo"}
      </Button>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function RequestImageGallery({ images }: { images: ServiceRequestImage[] }) {
  if (images.length === 0) {
    return <p className="text-sm text-slate-500">Aucune photo jointe.</p>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {images.map((image) => (
        <ImageThumb key={image.id} image={image} />
      ))}
    </div>
  );
}
