import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { generateQrCodeDataUrl } from "@/lib/qrcode";
import { getSiteUrl } from "@/lib/site-url";
import { APP_NAME } from "@/lib/constants";
import { PrintButton } from "@/components/ui/print-button";
import { formatDate } from "@/lib/utils";
import type { Certification, Profile, WorkerCertification } from "@/types";

export const metadata: Metadata = { title: "Certificat" };

interface WorkerCertificationWithRelations extends WorkerCertification {
  certification: Certification;
  worker: { profile: Profile };
}

export default async function WorkerCertificateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireRole("worker", "/worker/certifications");
  const { id } = await params;
  const supabase = await createClient();

  const { data: worker } = await supabase.from("workers").select("id").eq("profile_id", profile.id).single();
  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const { data } = await supabase
    .from("worker_certifications")
    .select("*, certification:certifications(*), worker:workers(profile:profiles(*))")
    .eq("id", id)
    .eq("worker_id", worker.id)
    .single();

  if (!data) {
    notFound();
  }

  const cert = data as unknown as WorkerCertificationWithRelations;
  const siteUrl = await getSiteUrl();
  const verifyUrl = `${siteUrl}/verifier/certificat/${cert.verification_token}`;
  const qrDataUrl = await generateQrCodeDataUrl(verifyUrl);

  return (
    <div className="space-y-4 print:space-y-0">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="text-xl font-semibold text-slate-900">Certificat</h1>
        <PrintButton />
      </div>

      <div className="mx-auto max-w-2xl rounded-2xl border-4 border-brand-700 bg-white p-10 text-center shadow-sm print:border-2 print:shadow-none">
        <div className="flex items-center justify-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-base font-bold text-white">
            N
          </span>
          <span className="text-lg font-bold text-brand-900">{APP_NAME}</span>
        </div>

        <p className="mt-8 text-sm uppercase tracking-wide text-slate-500">Certificat de réussite</p>
        <h2 className="mt-3 text-2xl font-bold text-slate-900">
          {cert.worker.profile.first_name} {cert.worker.profile.last_name}
        </h2>
        <p className="mt-4 text-base text-slate-700">a obtenu la certification</p>
        <p className="mt-1 text-xl font-semibold text-brand-800">{cert.certification.title}</p>

        <dl className="mx-auto mt-8 grid max-w-sm grid-cols-2 gap-4 text-left text-sm">
          <div>
            <dt className="text-slate-500">Numéro</dt>
            <dd className="font-medium text-slate-900">{cert.certificate_number}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Date d&apos;émission</dt>
            <dd className="font-medium text-slate-900">{formatDate(cert.issued_at)}</dd>
          </div>
          {cert.expires_at && (
            <div>
              <dt className="text-slate-500">Valable jusqu&apos;au</dt>
              <dd className="font-medium text-slate-900">{formatDate(cert.expires_at)}</dd>
            </div>
          )}
        </dl>

        <div className="mt-8 flex flex-col items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrDataUrl} alt="QR Code de vérification" className="h-32 w-32" />
          <p className="text-xs text-slate-400">Scannez pour vérifier ce certificat</p>
        </div>
      </div>
    </div>
  );
}
