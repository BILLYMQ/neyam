import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { CertificationStatusBadge } from "@/components/ui/status-badge";
import { formatDate } from "@/lib/utils";
import type { Certification, WorkerCertification } from "@/types";

export const metadata: Metadata = { title: "Certifications" };

interface WorkerCertificationWithCert extends WorkerCertification {
  certification: Certification;
}

export default async function WorkerCertificationsPage() {
  const profile = await requireRole("worker", "/worker/certifications");
  const supabase = await createClient();

  const { data: worker } = await supabase.from("workers").select("id").eq("profile_id", profile.id).single();
  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const { data } = await supabase
    .from("worker_certifications")
    .select("*, certification:certifications(*)")
    .eq("worker_id", worker.id)
    .order("issued_at", { ascending: false });

  const certifications = (data ?? []) as unknown as WorkerCertificationWithCert[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Certifications</h1>
        <p className="mt-1 text-sm text-slate-500">
          Vos certifications NEYAM obtenues après réussite d&apos;une formation.
        </p>
      </div>

      {certifications.length === 0 ? (
        <EmptyState
          title="Aucune certification pour le moment."
          description="Terminez une formation certifiante pour obtenir votre premier certificat."
        />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {certifications.map((cert) => (
              <Link
                key={cert.id}
                href={`/worker/certifications/${cert.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{cert.certification.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {cert.certificate_number} · Émis le {formatDate(cert.issued_at)}
                  </p>
                </div>
                <CertificationStatusBadge status={cert.status} />
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
