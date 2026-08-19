"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { verifyCompanyAction } from "@/lib/actions/companies";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import type { CompanyVerificationStatus } from "@/types";

export function VerifyCompanyActions({
  companyId,
  status,
}: {
  companyId: string;
  status: CompanyVerificationStatus;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function setStatus(next: CompanyVerificationStatus) {
    setError(null);
    startTransition(async () => {
      const result = await verifyCompanyAction(companyId, next);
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
      <div className="flex flex-wrap gap-2">
        {status !== "verified" && (
          <Button size="sm" disabled={isPending} onClick={() => setStatus("verified")}>
            {isPending ? "..." : "Vérifier"}
          </Button>
        )}
        {status !== "rejected" && (
          <Button size="sm" variant="outline" disabled={isPending} onClick={() => setStatus("rejected")}>
            Refuser
          </Button>
        )}
        {status !== "suspended" && status === "verified" && (
          <Button size="sm" variant="ghost" disabled={isPending} onClick={() => setStatus("suspended")}>
            Suspendre
          </Button>
        )}
      </div>
    </div>
  );
}
