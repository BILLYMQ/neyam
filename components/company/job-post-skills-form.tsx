"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setJobPostSkillsAction } from "@/lib/actions/jobs";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import type { Skill } from "@/types";

export function JobPostSkillsForm({
  jobPostId,
  allSkills,
  selectedSkillIds,
}: {
  jobPostId: string;
  allSkills: Skill[];
  selectedSkillIds: string[];
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set(selectedSkillIds));
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function toggle(skillId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(skillId)) next.delete(skillId);
      else next.add(skillId);
      return next;
    });
  }

  function handleSave() {
    setError(null);
    startTransition(async () => {
      const result = await setJobPostSkillsAction(
        jobPostId,
        Array.from(selected).map((skillId) => ({ skillId, required: true, importance: 2 })),
      );
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      {error && <Alert variant="error">{error}</Alert>}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {allSkills.map((skill) => (
          <label key={skill.id} className="flex items-center gap-2 text-sm text-slate-700">
            <Checkbox checked={selected.has(skill.id)} onChange={() => toggle(skill.id)} />
            {skill.name}
          </label>
        ))}
      </div>
      <Button size="sm" variant="outline" onClick={handleSave} disabled={isPending}>
        {isPending ? "Enregistrement..." : "Enregistrer les compétences"}
      </Button>
    </div>
  );
}
