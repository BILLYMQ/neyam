"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addTalentListMemberAction, createTalentListAction } from "@/lib/actions/recruiting-tools";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import type { TalentList } from "@/types";

export function AddToTalentListButton({
  companyId,
  workerId,
  talentLists,
}: {
  companyId: string;
  workerId: string;
  talentLists: TalentList[];
}) {
  const [open, setOpen] = useState(false);
  const [listId, setListId] = useState(talentLists[0]?.id ?? "");
  const [newListName, setNewListName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleAdd() {
    setError(null);
    startTransition(async () => {
      let targetListId = listId;

      if (!targetListId && newListName.trim()) {
        const created = await createTalentListAction(companyId, newListName.trim());
        if (!created.success) {
          setError(created.error);
          return;
        }
        targetListId = created.data;
      }

      if (!targetListId) {
        setError("Choisissez ou créez une liste.");
        return;
      }

      const result = await addTalentListMemberAction(targetListId, workerId);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setOpen(false);
      router.refresh();
    });
  }

  if (!open) {
    return (
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        + Liste
      </Button>
    );
  }

  return (
    <div className="w-60 space-y-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      {error && <Alert variant="error">{error}</Alert>}
      {talentLists.length > 0 && (
        <Select value={listId} onChange={(e) => setListId(e.target.value)}>
          {talentLists.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </Select>
      )}
      <Input
        placeholder="Ou créer une nouvelle liste"
        value={newListName}
        onChange={(e) => {
          setNewListName(e.target.value);
          setListId("");
        }}
      />
      <div className="flex gap-2">
        <Button size="sm" onClick={handleAdd} disabled={isPending}>
          {isPending ? "..." : "Ajouter"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Annuler
        </Button>
      </div>
    </div>
  );
}
