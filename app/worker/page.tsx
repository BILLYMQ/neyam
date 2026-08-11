import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { computeProfileCompletion } from "@/lib/workers/completion";
import { CompletionCard } from "@/components/worker/completion-card";
import { Card, CardContent } from "@/components/ui/card";
import type { Profile, Worker, WorkerDocument, WorkerSkill } from "@/types";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function WorkerDashboardPage() {
  const profile = await requireRole("worker", "/worker");
  const supabase = await createClient();

  const { data: worker } = await supabase
    .from("workers")
    .select("*")
    .eq("profile_id", profile.id)
    .single();

  if (!worker) {
    return (
      <Card>
        <CardContent>Profil travailleur introuvable.</CardContent>
      </Card>
    );
  }

  const [{ data: skills }, { data: documents }] = await Promise.all([
    supabase.from("worker_skills").select("*").eq("worker_id", worker.id),
    supabase.from("worker_documents").select("*").eq("worker_id", worker.id),
  ]);

  const completion = computeProfileCompletion({
    profile: profile as Profile,
    worker: worker as Worker,
    skills: (skills ?? []) as WorkerSkill[],
    documents: (documents ?? []) as WorkerDocument[],
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Bonjour, {profile.first_name || "travailleur"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Voici l&apos;état d&apos;avancement de votre profil professionnel NEYA.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CompletionCard completion={completion} verificationStatus={worker.verification_status} />
        </div>

        <Card className="h-fit">
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Prochaines étapes</h2>
            <p className="mt-2 text-sm text-slate-600">
              Complétez votre profil, ajoutez vos compétences et vos documents, puis
              soumettez votre candidature pour être vérifié par l&apos;équipe NEYA.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
