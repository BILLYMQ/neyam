import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/marketing/page-hero";
import { Card, CardContent } from "@/components/ui/card";
import { BadgeStatusBadge } from "@/components/ui/status-badge";
import { Badge } from "@/components/ui/badge";
import { isValidVerificationToken } from "@/lib/tokens";
import { getInitials } from "@/lib/utils";
import { formatDate } from "@/lib/utils";
import type { BadgePublic } from "@/types";

export const metadata: Metadata = { title: "Vérifier un badge" };

export default async function VerifyBadgePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const isValid = isValidVerificationToken(token);

  let result: BadgePublic | null = null;
  if (isValid) {
    const supabase = await createClient();
    const { data } = await supabase.rpc("get_badge_public", { p_token: token });
    result = (data?.[0] as BadgePublic | undefined) ?? null;
  }

  const isValidBadge = result?.status === "active";

  return (
    <>
      <PageHero eyebrow="Vérification" title="Vérifier un badge professionnel NEYAM" />
      <section className="py-16">
        <Container className="max-w-lg">
          {!result ? (
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-lg font-semibold text-red-600">Badge introuvable</p>
                <p className="mt-2 text-sm text-slate-500">
                  Ce lien ou ce QR Code ne correspond à aucun badge professionnel NEYAM.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent>
                <p
                  className={
                    isValidBadge
                      ? "text-center text-lg font-semibold text-emerald-600"
                      : "text-center text-lg font-semibold text-red-600"
                  }
                >
                  {isValidBadge ? "Badge NEYAM valide" : "Badge NEYAM invalide, suspendu ou expiré"}
                </p>

                <div className="mt-6 flex items-center gap-4">
                  {result.photo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={result.photo_url}
                      alt=""
                      className="h-16 w-16 flex-none rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 flex-none items-center justify-center rounded-full bg-brand-100 text-lg font-semibold text-brand-700">
                      {getInitials(result.first_name, result.last_name)}
                    </div>
                  )}
                  <div>
                    <p className="text-base font-semibold text-slate-900">
                      {result.first_name} {result.last_name}
                    </p>
                    <p className="text-sm text-slate-500">{result.professional_title || "Professionnel NEYAM"}</p>
                  </div>
                </div>

                <dl className="mt-6 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500">Numéro NEYAM</dt>
                    <dd className="font-medium text-slate-900">{result.badge_number}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500">Statut</dt>
                    <dd>
                      <BadgeStatusBadge status={result.status} />
                    </dd>
                  </div>
                  {result.issued_at && (
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-500">Émis le</dt>
                      <dd className="font-medium text-slate-900">{formatDate(result.issued_at)}</dd>
                    </div>
                  )}
                </dl>

                {result.certifications.length > 0 && (
                  <div className="mt-6">
                    <p className="mb-2 text-xs font-medium text-slate-500">Certifications actives</p>
                    <div className="flex flex-wrap gap-2">
                      {result.certifications.map((title) => (
                        <Badge key={title} tone="green">
                          {title}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </Container>
      </section>
    </>
  );
}
