import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { VerificationStatusBadge } from "@/components/ui/status-badge";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { WORKER_VERIFICATION_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Profile, Worker, WorkerVerificationStatus } from "@/types";

export const metadata: Metadata = { title: "Candidatures" };

interface WorkerWithProfile extends Worker {
  profile: Profile;
}

export default async function AdminCandidaturesPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string; ville?: string; depuis?: string }>;
}) {
  await requireAdmin();
  const { statut = "pending", ville = "", depuis = "" } = await searchParams;

  const supabase = await createClient();
  let query = supabase
    .from("workers")
    .select("*, profile:profiles!workers_profile_id_fkey(*)")
    .order("created_at", { ascending: false });

  if (statut !== "all") {
    query = query.eq("verification_status", statut as WorkerVerificationStatus);
  }

  const { data } = await query;
  let candidates = (data ?? []) as unknown as WorkerWithProfile[];

  if (ville) {
    candidates = candidates.filter((w) =>
      w.profile?.city?.toLowerCase().includes(ville.toLowerCase()),
    );
  }
  if (depuis) {
    const since = new Date(depuis);
    candidates = candidates.filter((w) => new Date(w.created_at) >= since);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Candidatures</h1>
        <p className="mt-1 text-sm text-slate-500">
          Examinez et validez les candidatures des travailleurs.
        </p>
      </div>

      <Card>
        <CardContent>
          <form method="GET" className="flex flex-wrap items-end gap-4">
            <div className="w-40">
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Statut</label>
              <Select name="statut" defaultValue={statut}>
                <option value="all">Tous</option>
                {Object.entries(WORKER_VERIFICATION_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="w-48">
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Ville</label>
              <Input name="ville" defaultValue={ville} placeholder="Ex : Douala" />
            </div>
            <div className="w-44">
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Depuis le</label>
              <Input name="depuis" type="date" defaultValue={depuis} />
            </div>
            <Button type="submit" variant="outline">
              Filtrer
            </Button>
          </form>
        </CardContent>
      </Card>

      {candidates.length === 0 ? (
        <EmptyState title="Aucune candidature ne correspond à ces filtres." />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {candidates.map((candidate) => (
              <Link
                key={candidate.id}
                href={`/admin/candidatures/${candidate.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {candidate.profile?.first_name} {candidate.profile?.last_name}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {candidate.professional_title || "Titre non renseigné"} ·{" "}
                    {candidate.profile?.city || "Ville non renseignée"}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-slate-400">{formatDate(candidate.created_at)}</span>
                  <VerificationStatusBadge status={candidate.verification_status} />
                </div>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
