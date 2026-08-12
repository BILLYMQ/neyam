"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setBadgeStatusAction } from "@/lib/actions/badges";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Alert } from "@/components/ui/alert";
import { BADGE_STATUS_LABELS } from "@/lib/constants";
import type { BadgeStatus } from "@/types";

const TRANSITIONS: BadgeStatus[] = ["active", "suspended", "revoked", "lost"];

export function BadgeStatusForm({ badgeId, currentStatus }: { badgeId: string; currentStatus: BadgeStatus }) {
  const [status, setStatus] = useState<BadgeStatus>(currentStatus === "active" ? "suspended" : "active");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleSubmit() {
    setError(null);
    startTransition(async () => {
      const result = await setBadgeStatusAction(badgeId, status, reason || undefined);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setReason("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      {error && <Alert variant="error">{error}</Alert>}
      <Select value={status} onChange={(e) => setStatus(e.target.value as BadgeStatus)}>
        {TRANSITIONS.map((s) => (
          <option key={s} value={s}>
            {BADGE_STATUS_LABELS[s]}
          </option>
        ))}
      </Select>
      <Textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        rows={2}
        placeholder="Motif (optionnel)"
      />
      <Button size="sm" onClick={handleSubmit} disabled={isPending}>
        {isPending ? "..." : "Appliquer"}
      </Button>
    </div>
  );
}
