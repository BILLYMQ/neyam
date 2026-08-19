"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { respondToJobInvitationAction } from "@/lib/actions/jobs";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function RespondToInvitationButtons({ invitationId }: { invitationId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function respond(accept: boolean) {
    setError(null);
    startTransition(async () => {
      const result = await respondToJobInvitationAction(invitationId, accept);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      {error && <Alert variant="error">{error}</Alert>}
      <div className="flex gap-2">
        <Button size="sm" onClick={() => respond(true)} disabled={isPending}>
          {isPending ? "..." : "Accepter et postuler"}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => respond(false)} disabled={isPending}>
          Refuser
        </Button>
      </div>
    </div>
  );
}
