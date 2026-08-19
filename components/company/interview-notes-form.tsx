"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addInterviewNoteAction, completeInterviewAction } from "@/lib/actions/jobs";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function InterviewNotesForm({
  interviewId,
  initialNotes,
  isCompleted,
}: {
  interviewId: string;
  initialNotes: string;
  isCompleted: boolean;
}) {
  const [notes, setNotes] = useState(initialNotes);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function saveNote() {
    setError(null);
    startTransition(async () => {
      const result = await addInterviewNoteAction(interviewId, notes);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  function complete() {
    setError(null);
    startTransition(async () => {
      const result = await completeInterviewAction(interviewId, notes);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50/50 p-3">
      <p className="text-xs font-medium uppercase text-amber-700">
        Notes privées — jamais visibles au candidat
      </p>
      {error && <Alert variant="error">{error}</Alert>}
      <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={saveNote} disabled={isPending}>
          {isPending ? "..." : "Enregistrer la note"}
        </Button>
        {!isCompleted && (
          <Button size="sm" onClick={complete} disabled={isPending}>
            {isPending ? "..." : "Clôturer l'entretien"}
          </Button>
        )}
      </div>
    </div>
  );
}
