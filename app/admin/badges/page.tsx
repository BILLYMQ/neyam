import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { BadgeStatusBadge } from "@/components/ui/status-badge";
import { IssueBadgeButton } from "@/components/admin/issue-badge-button";
import { formatDate } from "@/lib/utils";
import type { Profile, Worker, WorkerBadge, WorkerCertification } from "@/types";

export const metadata: Metadata = { title: "Badges" };

interface WorkerWithProfile extends Worker {
  profile: Profile;
}

export default async function AdminBadgesPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: badgesData }, { data: generalCertsData }] = await Promise.all([
    supabase
      .from("worker_badges")
      .select("*, worker:workers(*, profile:profiles!workers_profile_id_fkey(*))")
      .order("created_at", { ascending: false }),
    supabase
      .from("worker_certifications")
      .select("*, certification:certifications!inner(code), worker:workers(*, profile:profiles!workers_profile_id_fkey(*))")
      .eq("status", "active")
      .eq("certification.code", "NEYAM-GENERAL"),
  ]);

  const badges = (badgesData ?? []) as unknown as (WorkerBadge & { worker: WorkerWithProfile })[];
  const generalCerts = (generalCertsData ?? []) as unknown as (WorkerCertification & {
    worker: WorkerWithProfile;
  })[];

  const badgeByWorkerId = new Map(badges.map((b) => [b.worker_id, b]));
  const eligibleCandidates = generalCerts.filter((cert) => {
    const existing = badgeByWorkerId.get(cert.worker_id);
    return !existing || !["active", "suspended"].includes(existing.status);
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Badges professionnels NEYAM</h1>
        <p className="mt-1 text-sm text-slate-500">
          Un badge n&apos;est jamais émis automatiquement — vérifiez l&apos;éligibilité avant émission.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">
          Professionnels éligibles {eligibleCandidates.length > 0 && `(${eligibleCandidates.length})`}
        </h2>
        {eligibleCandidates.length === 0 ? (
          <EmptyState title="Aucun professionnel éligible pour le moment." />
        ) : (
          <Card>
            <div className="divide-y divide-slate-100">
              {eligibleCandidates.map((cert) => (
                <div key={cert.worker_id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {cert.worker.profile.first_name} {cert.worker.profile.last_name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {cert.worker.professional_title || "Professionnel NEYAM"}
                    </p>
                  </div>
                  <IssueBadgeButton workerId={cert.worker_id} />
                </div>
              ))}
            </div>
          </Card>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Tous les badges</h2>
        {badges.length === 0 ? (
          <EmptyState title="Aucun badge émis pour le moment." />
        ) : (
          <Card>
            <div className="divide-y divide-slate-100">
              {badges.map((badge) => (
                <Link
                  key={badge.id}
                  href={`/admin/badges/${badge.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {badge.worker.profile.first_name} {badge.worker.profile.last_name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {badge.badge_number}
                      {badge.issued_at && ` · Émis le ${formatDate(badge.issued_at)}`}
                    </p>
                  </div>
                  <BadgeStatusBadge status={badge.status} />
                </Link>
              ))}
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}
