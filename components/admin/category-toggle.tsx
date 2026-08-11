"use client";

import { useTransition } from "react";
import { toggleCategoryActiveAction } from "@/lib/actions/admin";
import { Button } from "@/components/ui/button";

export function CategoryToggle({
  categoryId,
  isActive,
}: {
  categoryId: string;
  isActive: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      await toggleCategoryActiveAction(categoryId, !isActive);
    });
  }

  return (
    <Button variant="outline" size="sm" onClick={handleClick} disabled={isPending}>
      {isPending ? "..." : isActive ? "Désactiver" : "Activer"}
    </Button>
  );
}
