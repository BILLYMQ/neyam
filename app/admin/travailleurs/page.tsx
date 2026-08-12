import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { VerificationStatusBadge, AccountStatusBadge } from "@/components/ui/status-badge";
import type { Profile, Worker } from "@/types";

export const metadata: Metadata = { title: "Travailleurs" };

interface WorkerWithProfile extends Worker {
  profile: Profile;
}

export default async function AdminWorkersPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from("workers")
    .select("*, profile:profiles!workers_profile_id_fkey(*)")
    .order("created_at", { ascending: false });

  const workers = (data ?? []) as unknown as WorkerWithProfile[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Travailleurs</h1>
        <p className="mt-1 text-sm text-slate-500">
          Ensemble des comptes travailleurs inscrits sur NEYAM.
        </p>
      </div>

      {workers.length === 0 ? (
        <EmptyState title="Aucun travailleur inscrit pour le moment." />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {workers.map((worker) => (
              <Link
                key={worker.id}
                href={`/admin/candidatures/${worker.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {worker.profile?.first_name} {worker.profile?.last_name}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {worker.professional_title || "Titre non renseigné"} ·{" "}
                    {worker.profile?.city || "Ville non renseignée"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <AccountStatusBadge status={worker.profile?.account_status} />
                  <VerificationStatusBadge status={worker.verification_status} />
                </div>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
