import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { UserSettingsForm } from "@/components/settings/user-settings-form";
import type { UserSettingsRow } from "@/types";

export const metadata: Metadata = { title: "Paramètres" };

export default async function WorkerSettingsPage() {
  const profile = await requireRole("worker", "/worker/parametres");
  const supabase = await createClient();

  const { data } = await supabase
    .from("user_settings")
    .select("*")
    .eq("profile_id", profile.id)
    .maybeSingle();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Paramètres</h1>
        <p className="mt-1 text-sm text-slate-500">Langue, notifications et confidentialité.</p>
      </div>
      <Card>
        <CardContent>
          <UserSettingsForm initialSettings={data as UserSettingsRow | null} />
        </CardContent>
      </Card>
    </div>
  );
}
