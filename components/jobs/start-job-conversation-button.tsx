"use client";

import { useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getOrCreateJobConversationAction } from "@/lib/actions/job-messaging";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import type { JobConversationRelatedType } from "@/types";

export function StartJobConversationButton({
  relatedType,
  relatedId,
  label = "Envoyer un message",
}: {
  relatedType: JobConversationRelatedType;
  relatedId: string;
  label?: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();
  const basePath = pathname.startsWith("/entreprise") ? "/entreprise/messages" : "/worker/messages-emploi";

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const result = await getOrCreateJobConversationAction(relatedType, relatedId);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.push(`${basePath}/${result.data}`);
    });
  }

  return (
    <div>
      <Button variant="outline" size="sm" onClick={handleClick} disabled={isPending}>
        {isPending ? "Ouverture..." : label}
      </Button>
      {error && (
        <div className="mt-2">
          <Alert variant="error">{error}</Alert>
        </div>
      )}
    </div>
  );
}
