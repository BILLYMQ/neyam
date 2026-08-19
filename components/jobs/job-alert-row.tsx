"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteJobAlertAction, updateJobAlertStatusAction } from "@/lib/actions/job-alerts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EMPLOYMENT_TYPE_LABELS, JOB_ALERT_FREQUENCY_LABELS } from "@/lib/constants";
import type { JobAlert } from "@/types";

export function JobAlertRow({ alert }: { alert: JobAlert }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function toggleActive() {
    setError(null);
    startTransition(async () => {
      const result = await updateJobAlertStatusAction(alert.id, !alert.is_active);
      if (!result.success) setError(result.error);
      router.refresh();
    });
  }

  function handleDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteJobAlertAction(alert.id);
      if (!result.success) setError(result.error);
      router.refresh();
    });
  }

  const criteria = [
    alert.job_title_keyword,
    alert.city,
    alert.employment_type ? EMPLOYMENT_TYPE_LABELS[alert.employment_type] : null,
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-2 border-b border-slate-100 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-semibold text-slate-900">
          {criteria.length > 0 ? criteria.join(" · ") : "Toutes les offres"}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>{JOB_ALERT_FREQUENCY_LABELS[alert.frequency] ?? alert.frequency}</span>
          <Badge tone={alert.is_active ? "green" : "slate"}>{alert.is_active ? "Active" : "Inactive"}</Badge>
        </div>
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={toggleActive} disabled={isPending}>
          {isPending ? "..." : alert.is_active ? "Désactiver" : "Activer"}
        </Button>
        <Button variant="ghost" size="sm" onClick={handleDelete} disabled={isPending}>
          Supprimer
        </Button>
      </div>
    </div>
  );
}
