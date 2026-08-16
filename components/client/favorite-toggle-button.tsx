"use client";

import { useState, useTransition } from "react";
import { toggleFavoriteWorkerAction } from "@/lib/actions/favorites";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export function FavoriteToggleButton({
  workerId,
  initialFavorite,
  className,
}: {
  workerId: string;
  initialFavorite: boolean;
  className?: string;
}) {
  const [favorite, setFavorite] = useState(initialFavorite);
  const [isPending, startTransition] = useTransition();
  const { showToast } = useToast();

  function handleClick(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    const next = !favorite;
    setFavorite(next);
    startTransition(async () => {
      const result = await toggleFavoriteWorkerAction(workerId, next);
      if (!result.success) {
        setFavorite(!next);
        showToast(result.error, "error");
      } else {
        showToast(next ? "Ajouté à vos favoris." : "Retiré de vos favoris.");
      }
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-label={favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
      aria-pressed={favorite}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-full border bg-white shadow-sm transition-colors",
        favorite ? "border-red-200 text-red-500" : "border-slate-200 text-slate-400 hover:text-slate-600",
        className,
      )}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill={favorite ? "currentColor" : "none"} aria-hidden="true">
        <path
          d="M12 21s-7.5-4.6-10-9.1C.5 8.2 2.4 5 5.8 5c1.9 0 3.4 1 4.2 2.4C10.8 6 12.3 5 14.2 5c3.4 0 5.3 3.2 3.8 6.9C19.5 16.4 12 21 12 21z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
