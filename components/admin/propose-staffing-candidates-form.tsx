"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { proposeStaffingCandidatesAction } from "@/lib/actions/staffing";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

interface CandidateOption {
  workerId: string;
  name: string;
  alreadyProposed: boolean;
}

export function ProposeStaffingCandidatesForm({
  staffingRequestId,
  candidates,
}: {
  staffingRequestId: string;
  candidates: CandidateOption[];
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function toggle(workerId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(workerId)) next.delete(workerId);
      else next.add(workerId);
      return next;
    });
  }

  function handleSubmit() {
    if (selected.size === 0) {
      setError("Sélectionnez au moins un professionnel.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await proposeStaffingCandidatesAction(staffingRequestId, Array.from(selected));
      if (!result.success) {
        setError(result.error);
        return;
      }
      setSelected(new Set());
      setOpen(false);
      router.refresh();
    });
  }

  if (!open) {
    return (
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        Proposer des candidats
      </Button>
    );
  }

  return (
    <div className="space-y-3 rounded-lg border border-slate-200 p-3">
      {error && <Alert variant="error">{error}</Alert>}
      {candidates.length === 0 ? (
        <p className="text-sm text-slate-500">Aucun professionnel vérifié disponible.</p>
      ) : (
        <div className="max-h-56 space-y-1 overflow-y-auto">
          {candidates.map((c) => (
            <label key={c.workerId} className="flex items-center gap-2 text-sm text-slate-700">
              <Checkbox checked={selected.has(c.workerId)} onChange={() => toggle(c.workerId)} />
              {c.name}
              {c.alreadyProposed && <span className="text-xs text-slate-400">(déjà proposé)</span>}
            </label>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <Button size="sm" onClick={handleSubmit} disabled={isPending}>
          {isPending ? "Envoi..." : "Envoyer les propositions"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Annuler
        </Button>
      </div>
    </div>
  );
}
