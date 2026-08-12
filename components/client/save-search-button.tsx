"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveSearchAction } from "@/lib/actions/saved-searches";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";

export function SaveSearchButton({ query }: { query: Record<string, unknown> }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleSave() {
    setError(null);
    startTransition(async () => {
      const result = await saveSearchAction(name, query);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setOpen(false);
      setName("");
      router.refresh();
    });
  }

  if (!open) {
    return (
      <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(true)}>
        Enregistrer cette recherche
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Nom de la recherche"
        className="w-56"
      />
      <Button type="button" size="sm" onClick={handleSave} disabled={isPending || !name.trim()}>
        Enregistrer
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
        Annuler
      </Button>
      {error && <Alert variant="error">{error}</Alert>}
    </div>
  );
}
