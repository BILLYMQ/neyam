import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/marketing/page-hero";
import { Card, CardContent } from "@/components/ui/card";
import { CertificationStatusBadge } from "@/components/ui/status-badge";
import { isValidVerificationToken } from "@/lib/tokens";
import { formatDate } from "@/lib/utils";
import type { CertificatePublic } from "@/types";

export const metadata: Metadata = { title: "Vérifier un certificat" };

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const isValid = isValidVerificationToken(token);

  let result: CertificatePublic | null = null;
  if (isValid) {
    const supabase = await createClient();
    const { data } = await supabase.rpc("get_certificate_public", { p_token: token });
    result = (data?.[0] as CertificatePublic | undefined) ?? null;
  }

  return (
    <>
      <PageHero eyebrow="Vérification" title="Vérifier un certificat NEYAM" />
      <section className="py-16">
        <Container className="max-w-lg">
          {!result ? (
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-lg font-semibold text-red-600">Certificat introuvable</p>
                <p className="mt-2 text-sm text-slate-500">
                  Ce lien ou ce QR Code ne correspond à aucun certificat NEYAM valide.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent>
                <div className="flex items-center justify-between">
                  <p className="text-lg font-semibold text-slate-900">
                    {result.first_name} {result.last_name}
                  </p>
                  <CertificationStatusBadge status={result.status} />
                </div>
                <p className="mt-1 text-sm text-slate-600">{result.certification_title}</p>
                <dl className="mt-6 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500">Numéro</dt>
                    <dd className="font-medium text-slate-900">{result.certificate_number}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500">Émis le</dt>
                    <dd className="font-medium text-slate-900">{formatDate(result.issued_at)}</dd>
                  </div>
                  {result.expires_at && (
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-500">Expire le</dt>
                      <dd className="font-medium text-slate-900">{formatDate(result.expires_at)}</dd>
                    </div>
                  )}
                </dl>
              </CardContent>
            </Card>
          )}
        </Container>
      </section>
    </>
  );
}
