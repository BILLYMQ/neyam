import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { RespondToCompanyInvitationButtons } from "@/components/company/respond-to-company-invitation-buttons";
import { getCurrentProfile } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Rejoindre une entreprise" };

export default async function JoinCompanyPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const profile = await getCurrentProfile();

  return (
    <div className="min-h-screen bg-neyam-surface py-16">
      <Container className="max-w-md">
        <Card>
          <CardContent className="space-y-4 text-center">
            <h1 className="text-lg font-semibold text-slate-900">Invitation à rejoindre une entreprise</h1>

            {!token ? (
              <p className="text-sm text-slate-600">Lien d&apos;invitation invalide ou incomplet.</p>
            ) : !profile ? (
              <div className="space-y-3">
                <p className="text-sm text-slate-600">
                  Connectez-vous avec le compte NEYAM correspondant à l&apos;e-mail invité pour accepter
                  cette invitation.
                </p>
                <ButtonLink href={`/connexion?next=${encodeURIComponent(`/rejoindre-entreprise?token=${token}`)}`}>
                  Se connecter
                </ButtonLink>
              </div>
            ) : (
              <RespondToCompanyInvitationButtons token={token} />
            )}
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}
