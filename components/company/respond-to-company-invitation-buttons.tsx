"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { respondToCompanyInvitationAction } from "@/lib/actions/companies";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function RespondToCompanyInvitationButtons({ token }: { token: string }) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function respond(accept: boolean) {
    setError(null);
    startTransition(async () => {
      const result = await respondToCompanyInvitationAction(token, accept);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.push("/entreprise");
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      {error && <Alert variant="error">{error}</Alert>}
      <div className="flex gap-2">
        <Button onClick={() => respond(true)} disabled={isPending}>
          {isPending ? "..." : "Accepter l'invitation"}
        </Button>
        <Button variant="outline" onClick={() => respond(false)} disabled={isPending}>
          Refuser
        </Button>
      </div>
    </div>
  );
}
