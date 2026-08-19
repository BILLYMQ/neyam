"use client";

import { useState, useTransition } from "react";
import { logAdminJobConversationAccessAction } from "@/lib/actions/admin-job-conversations";
import { JobConversationThread, type JobConversationThreadProps } from "@/components/jobs/job-conversation-thread";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

const REASONS = [
  { value: "signalement", label: "Signalement" },
  { value: "litige", label: "Litige" },
  { value: "moderation", label: "Modération" },
  { value: "enquete_securite", label: "Enquête de sécurité" },
];

export function AdminConversationAccessGate(props: JobConversationThreadProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [reason, setReason] = useState(REASONS[0].value);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleUnlock() {
    setError(null);
    startTransition(async () => {
      const result = await logAdminJobConversationAccessAction(props.conversationId, reason);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setUnlocked(true);
    });
  }

  if (unlocked) {
    return <JobConversationThread {...props} />;
  }

  return (
    <Card>
      <CardContent className="space-y-3">
        <p className="text-sm text-slate-700">
          L&apos;accès administrateur à une conversation emploi est journalisé. Indiquez le motif de
          consultation.
        </p>
        {error && <Alert variant="error">{error}</Alert>}
        <Select value={reason} onChange={(e) => setReason(e.target.value)}>
          {REASONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </Select>
        <Button onClick={handleUnlock} disabled={isPending}>
          {isPending ? "..." : "Consulter la conversation"}
        </Button>
      </CardContent>
    </Card>
  );
}
