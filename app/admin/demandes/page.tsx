import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { RequestStatusBadge, UrgencyBadge } from "@/components/ui/status-badge";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SERVICE_REQUEST_STATUS_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Profile, ServiceRequest, ServiceRequestStatus } from "@/types";

export const metadata: Metadata = { title: "Demandes" };

interface RequestWithClient extends ServiceRequest {
  client: Profile;
}

export default async function AdminDemandesPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string; ville?: string; depuis?: string }>;
}) {
  await requireAdmin();
  const { statut = "submitted", ville = "", depuis = "" } = await searchParams;

  const supabase = await createClient();
  let query = supabase
    .from("service_requests")
    .select("*, client:profiles(*)")
    .order("created_at", { ascending: false });

  if (statut !== "all") {
    query = query.eq("status", statut as ServiceRequestStatus);
  }
  if (ville) {
    query = query.ilike("city", ville);
  }
  if (depuis) {
    query = query.gte("created_at", depuis);
  }

  const { data } = await query;
  const requests = (data ?? []) as unknown as RequestWithClient[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Demandes de service</h1>
        <p className="mt-1 text-sm text-slate-500">
          Examinez les demandes des clients et affectez un professionnel.
        </p>
      </div>

      <Card>
        <CardContent>
          <form method="GET" className="flex flex-wrap items-end gap-4">
            <div className="w-48">
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Statut</label>
              <Select name="statut" defaultValue={statut}>
                <option value="all">Tous</option>
                {Object.entries(SERVICE_REQUEST_STATUS_LABELS).map(([value, label]) => (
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

      {requests.length === 0 ? (
        <EmptyState title="Aucune demande ne correspond à ces filtres." />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {requests.map((request) => (
              <Link
                key={request.id}
                href={`/admin/demandes/${request.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{request.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {request.client?.first_name} {request.client?.last_name} ·{" "}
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
