"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createSavedSearchAction, deleteSavedSearchAction } from "@/lib/actions/recruiting-tools";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { filtersToQueryString } from "@/lib/jobs/query-string";
import type { CandidateSavedSearch } from "@/types";

export function SavedSearchesBar({
  companyId,
  savedSearches,
}: {
  companyId: string;
  savedSearches: CandidateSavedSearch[];
}) {
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleSave() {
    if (!name.trim()) {
      setError("Donnez un nom à cette recherche.");
      return;
    }
    setError(null);
    const filters = Object.fromEntries(searchParams.entries());
    startTransition(async () => {
      const result = await createSavedSearchAction(companyId, name.trim(), filters);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setSaving(false);
      setName("");
      router.refresh();
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteSavedSearchAction(id);
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      {savedSearches.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {savedSearches.map((s) => (
            <div key={s.id} className="flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs">
              <Link href={`/entreprise/candidats?${filtersToQueryString(s.filters)}`} className="text-slate-700 hover:text-brand-700">
                {s.name}
              </Link>
              <button
                type="button"
                onClick={() => handleDelete(s.id)}
                className="text-slate-300 hover:text-red-500"
                aria-label="Supprimer cette recherche"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}

      {saving ? (
        <div className="flex items-center gap-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nom de la recherche"
            className="max-w-xs"
          />
          <Button size="sm" onClick={handleSave} disabled={isPending}>
            {isPending ? "..." : "Enregistrer"}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setSaving(false)}>
            Annuler
          </Button>
        </div>
      ) : (
        <button type="button" onClick={() => setSaving(true)} className="text-xs font-medium text-brand-600 hover:underline">
          Enregistrer cette recherche
        </button>
      )}
    </div>
  );
}
