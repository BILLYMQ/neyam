"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { issueCertificationAction } from "@/lib/actions/certifications";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function IssueCertificationButton({
  workerId,
  certificationId,
}: {
  workerId: string;
  certificationId: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleIssue() {
    setError(null);
    startTransition(async () => {
      const result = await issueCertificationAction(workerId, certificationId);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setSuccess(true);
      router.refresh();
    });
  }

  if (success) return <Alert variant="success">Certification délivrée.</Alert>;

  return (
    <div className="space-y-2">
      {error && <p className="text-xs text-red-600">{error}</p>}
      <Button size="sm" onClick={handleIssue} disabled={isPending}>
        {isPending ? "..." : "Délivrer la certification"}
      </Button>
    </div>
  );
}
