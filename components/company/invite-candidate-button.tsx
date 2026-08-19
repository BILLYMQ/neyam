"use client";

import { useState, useTransition } from "react";
import { sendJobInvitationAction, toggleFavoriteCandidateAction } from "@/lib/actions/jobs";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { useToast } from "@/components/ui/toast";
import type { JobPost } from "@/types";

export function InviteCandidateButton({
  companyId,
  workerId,
  jobPosts,
  isFavorite,
}: {
  companyId: string;
  workerId: string;
  jobPosts: Pick<JobPost, "id" | "title">[];
  isFavorite: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [jobPostId, setJobPostId] = useState(jobPosts[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const [favorite, setFavorite] = useState(isFavorite);
  const [isPending, startTransition] = useTransition();
  const { showToast } = useToast();

  function handleInvite() {
    if (!jobPostId) {
      setError("Créez d'abord une offre pour inviter des candidats.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await sendJobInvitationAction(jobPostId, workerId);
      if (!result.success) {
        setError(result.error);
        return;
      }
      showToast("Invitation envoyée.", "success");
      setOpen(false);
    });
  }

  function handleToggleFavorite() {
    startTransition(async () => {
      const result = await toggleFavoriteCandidateAction(companyId, workerId, !favorite);
      if (result.success) setFavorite(!favorite);
    });
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleToggleFavorite}
          disabled={isPending}
          className="text-xs font-medium text-slate-400 hover:text-brand-600"
        >
          {favorite ? "★ Favori" : "☆ Ajouter aux favoris"}
        </button>
        {!open && (
          <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
            Inviter
          </Button>
        )}
      </div>
      {open && (
        <div className="w-64 space-y-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
          {error && <Alert variant="error">{error}</Alert>}
          <Select value={jobPostId} onChange={(e) => setJobPostId(e.target.value)}>
            {jobPosts.length === 0 && <option value="">Aucune offre disponible</option>}
            {jobPosts.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </Select>
          <div className="flex gap-2">
            <Button size="sm" onClick={handleInvite} disabled={isPending}>
              {isPending ? "..." : "Envoyer"}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
              Annuler
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
