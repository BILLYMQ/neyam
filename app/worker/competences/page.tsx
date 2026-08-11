import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { AddSkillForm } from "@/components/worker/add-skill-form";
import { SkillRowActions } from "@/components/worker/skill-row-actions";
import { SKILL_LEVEL_LABELS } from "@/lib/constants";
import type { Skill, WorkerSkillWithSkill } from "@/types";

export const metadata: Metadata = { title: "Mes compétences" };

export default async function WorkerSkillsPage() {
  const profile = await requireRole("worker", "/worker/competences");
  const supabase = await createClient();

  const { data: worker } = await supabase
    .from("workers")
    .select("id")
    .eq("profile_id", profile.id)
    .single();

  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const [{ data: workerSkills }, { data: allSkills }] = await Promise.all([
    supabase
      .from("worker_skills")
      .select("*, skill:skills(*)")
      .eq("worker_id", worker.id)
      .order("created_at", { ascending: false }),
    supabase.from("skills").select("*").eq("is_active", true).order("name"),
  ]);

  const skills = (workerSkills ?? []) as unknown as WorkerSkillWithSkill[];
  const usedSkillIds = new Set(skills.map((s) => s.skill_id));
  const availableSkills = ((allSkills ?? []) as Skill[]).filter((s) => !usedSkillIds.has(s.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Mes compétences</h1>
        <p className="mt-1 text-sm text-slate-500">
          Déclarez vos compétences et choisissez celle qui vous représente le mieux.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {skills.length === 0 ? (
            <EmptyState
              title="Vous n'avez encore ajouté aucune compétence."
              description="Ajoutez votre première compétence pour compléter votre profil."
            />
          ) : (
            skills.map((workerSkill) => (
              <Card key={workerSkill.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {workerSkill.skill.name}
                      </p>
                      {workerSkill.is_primary && <Badge tone="blue">Principale</Badge>}
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                      {SKILL_LEVEL_LABELS[workerSkill.experience_level]}
                      {workerSkill.years_experience !== null &&
                        ` · ${workerSkill.years_experience} an(s) d'expérience`}
                    </p>
                  </div>
                  <SkillRowActions
                    workerSkillId={workerSkill.id}
                    isPrimary={workerSkill.is_primary}
                  />
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <Card className="h-fit">
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Ajouter une compétence</h2>
            <div className="mt-4">
              <AddSkillForm availableSkills={availableSkills} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
