import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { AccountStatusBadge } from "@/components/ui/status-badge";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function ClientDashboardPage() {
  const profile = await requireRole("client", "/client");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Bonjour, {profile.first_name || "cher client"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Bienvenue sur votre espace NEYA.
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">Statut du compte</p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {profile.city ? `${profile.city}` : "Ville non renseignée"}
            </p>
          </div>
          <AccountStatusBadge status={profile.account_status} />
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <h2 className="text-sm font-semibold text-slate-900">À venir</h2>
          <p className="mt-2 text-sm text-slate-600">
            La recherche de professionnels, les demandes de service et les missions seront
            disponibles dans une prochaine phase de NEYA.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
