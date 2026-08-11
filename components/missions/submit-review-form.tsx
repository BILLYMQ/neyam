"use client";

import { useActionState, useState } from "react";
import { submitReviewAction } from "@/lib/actions/reviews";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import type { ActionResult } from "@/types";

const initialState: ActionResult<string> | null = null;

export function SubmitReviewForm({
  missionId,
  reviewedProfileId,
  label,
}: {
  missionId: string;
  reviewedProfileId: string;
  label: string;
}) {
  const [rating, setRating] = useState(0);
  const [state, formAction] = useActionState(submitReviewAction, initialState);

  if (state?.success) {
    return <Alert variant="success">Merci, votre évaluation a été enregistrée.</Alert>;
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="missionId" value={missionId} />
      <input type="hidden" name="reviewedProfileId" value={reviewedProfileId} />
      <input type="hidden" name="rating" value={rating} />
      {state && !state.success && <Alert variant="error">{state.error}</Alert>}

      <div>
        <p className="mb-2 text-sm font-medium text-slate-700">{label}</p>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              aria-label={`${value} étoile(s)`}
              className={cn(
                "text-2xl transition-colors",
                value <= rating ? "text-amber-500" : "text-slate-200 hover:text-amber-300",
              )}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <Textarea name="comment" rows={3} placeholder="Un commentaire (optionnel)" />

      <SubmitButton variant="primary" size="sm" pendingLabel="Envoi..." disabled={rating === 0}>
        Envoyer l&apos;évaluation
      </SubmitButton>
    </form>
  );
}
