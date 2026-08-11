import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { RequestStatusBadge, UrgencyBadge } from "@/components/ui/status-badge";
import { formatDate } from "@/lib/utils";
import type { ServiceRequest } from "@/types";

export const metadata: Metadata = { title: "Mes demandes" };

export default async function ClientDemandesPage() {
  const profile = await requireRole("client", "/client/demandes");
  const supabase = await createClient();

  const { data } = await supabase
    .from("service_requests")
    .select("*")
    .eq("client_id", profile.id)
    .order("created_at", { ascending: false });

  const requests = (data ?? []) as ServiceRequest[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Mes demandes</h1>
          <p className="mt-1 text-sm text-slate-500">
            Suivez l&apos;état de vos demandes de service.
          </p>
        </div>
        <ButtonLink href="/client/demander">Nouvelle demande</ButtonLink>
      </div>

      {requests.length === 0 ? (
        <EmptyState
          title="Vous n'avez encore fait aucune demande."
          description="Décrivez votre besoin pour recevoir un professionnel vérifié."
          action={<ButtonLink href="/client/demander">Faire ma première demande</ButtonLink>}
        />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {requests.map((request) => (
              <Link
                key={request.id}
                href={`/client/demandes/${request.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{request.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {request.city || "Ville non renseignée"} · {formatDate(request.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <UrgencyBadge urgency={request.urgency} />
                  <RequestStatusBadge status={request.status} />
                </div>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
