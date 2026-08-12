import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { ProfileForm } from "@/components/worker/profile-form";
import type { Worker } from "@/types";

export const metadata: Metadata = { title: "Mon profil" };

export default async function WorkerProfilePage() {
  const profile = await requireRole("worker", "/worker/profil");
  const supabase = await createClient();

  const { data: worker } = await supabase
    .from("workers")
    .select("*")
    .eq("profile_id", profile.id)
    .single();

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900">Mon profil</h1>
      <p className="mt-1 text-sm text-slate-500">
        Ces informations seront visibles par l&apos;équipe NEYAM et, une fois votre profil
        vérifié, par les clients potentiels.
      </p>

      <Card className="mt-6">
        <CardContent>
          <ProfileForm profile={profile} worker={worker as Worker} />
        </CardContent>
      </Card>
    </div>
  );
}
