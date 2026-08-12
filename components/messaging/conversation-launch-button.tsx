"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { getOrCreateConversationAction } from "@/lib/actions/messaging";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export interface ConversationLaunchButtonProps {
  missionId: string;
  basePath: "/worker/messages" | "/client/messages" | "/admin/messages";
  label?: string;
}

export function ConversationLaunchButton({ missionId, basePath, label = "Contacter" }: ConversationLaunchButtonProps) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const result = await getOrCreateConversationAction(missionId);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.push(`${basePath}/${result.data}`);
    });
  }

  return (
    <div>
      <Button type="button" variant="outline" onClick={handleClick} disabled={isPending}>
        {isPending ? "Ouverture…" : label}
      </Button>
      {error && (
        <div className="mt-2">
          <Alert variant="error">{error}</Alert>
        </div>
      )}
    </div>
  );
}
