"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { updatePresenceAction } from "@/lib/actions/availability";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import type { WorkerPresenceStatus } from "@/types";

export function QuickAvailabilityToggle({ currentStatus }: { currentStatus: WorkerPresenceStatus }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const { showToast } = useToast();
  const isAvailable = currentStatus === "available_now";

  function handleClick() {
    const formData = new FormData();
    const nextAvailable = !isAvailable;
    formData.set("status", nextAvailable ? "available_now" : "unavailable");
    startTransition(async () => {
      const result = await updatePresenceAction(null, formData);
      if (result.success) {
        showToast(nextAvailable ? "Vous êtes maintenant disponible." : "Vous êtes passé indisponible.");
      } else {
        showToast(result.error, "error");
      }
      router.refresh();
    });
  }

  return (
    <Button type="button" variant={isAvailable ? "primary" : "outline"} onClick={handleClick} disabled={isPending}>
      <span className={`h-2 w-2 rounded-full ${isAvailable ? "bg-emerald-300" : "bg-slate-400"}`} />
      {isPending ? "…" : isAvailable ? "Je suis disponible" : "Me rendre disponible"}
    </Button>
  );
}
