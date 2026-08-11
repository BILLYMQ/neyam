import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { RequestStatusBadge, UrgencyBadge } from "@/components/ui/status-badge";
import { RequestImageGallery } from "@/components/requests/request-image-gallery";
import { MissionTimeline } from "@/components/missions/mission-timeline";
import { MatchingResults } from "@/components/admin/matching-results";
import { CreateQuoteForm } from "@/components/admin/create-quote-form";
import { QuoteStatusBadge } from "@/components/ui/status-badge";
import { REQUEST_URGENCY_LABELS } from "@/lib/constants";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";
import type {
  Mission,
  MissionEvent,
  Profile,
  Quote,
  ServiceRequest,
  ServiceRequestImage,
  WorkerSearchResult,
} from "@/types";

export const metadata: Metadata = { title: "Détail de la demande" };

interface RequestWithClient extends ServiceRequest {
  client: Profile;
}

export default async function AdminRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();

  const { data: request } = await supabase
    .from("service_requests")
    .select("*, client:profiles(*)")
    .eq("id", id)
    .single();

  if (!request) {
    notFound();
  }

  const requestData = request as unknown as RequestWithClient;

  const [{ data: images }, { data: mission }, { data: quotesData }] = await Promise.all([
    supabase.from("service_request_images").select("*").eq("request_id", id),
    supabase
      .from("missions")
      .select("*")
      .eq("request_id", id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("quotes")
      .select("*")
      .eq("service_request_id", id)
      .order("created_at", { ascending: false }),
  ]);

  const missionData = mission as Mission | null;
  const quotes = (quotesData ?? []) as Quote[];
  const canQuote = missionData !== null && !["completed", "cancelled"].includes(missionData.status);

  let events: MissionEvent[] = [];
  if (missionData) {
    const { data } = await supabase
      .from("mission_events")
      .select("*")
      .eq("mission_id", missionData.id)
      .order("created_at", { ascending: false });
    events = (data ?? []) as MissionEvent[];
  }

  const canAssign = ["submitted", "reviewing"].includes(requestData.status);

  let matches: WorkerSearchResult[] = [];
  if (canAssign) {
    const { data } = await supabase.rpc("search_workers", {
      p_request_id: id,
      p_limit: 10,
      p_offset: 0,
    });
    matches = (data ?? []) as WorkerSearchResult[];
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{requestData.title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {requestData.client?.first_name} {requestData.client?.last_name} ·{" "}
            {formatDate(requestData.created_at)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <UrgencyBadge urgency={requestData.urgency} />
          <RequestStatusBadge status={requestData.status} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardContent>
              <h2 className="text-sm font-semibold text-slate-900">Détails</h2>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-slate-500">Client</dt>
                  <dd className="mt-0.5 text-slate-900">
                    {requestData.client?.first_name} {requestData.client?.last_name}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Téléphone</dt>
                  <dd className="mt-0.5 text-slate-900">{requestData.client?.phone || "—"}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Ville</dt>
                  <dd className="mt-0.5 text-slate-900">{requestData.city || "—"}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Quartier</dt>
                  <dd className="mt-0.5 text-slate-900">{requestData.district || "—"}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Urgence</dt>
                  <dd className="mt-0.5 text-slate-900">
                    {REQUEST_URGENCY_LABELS[requestData.urgency]}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Budget estimé</dt>
                  <dd className="mt-0.5 text-slate-900">
                    {requestData.estimated_budget
                      ? `${requestData.estimated_budget.toLocaleString("fr-FR")} FCFA`
                      : "Non précisé"}
                  </dd>
                </div>
              </dl>
              {requestData.description && (
                <div className="mt-4">
                  <dt className="text-sm text-slate-500">Description</dt>
                  <dd className="mt-1 text-sm text-slate-700">{requestData.description}</dd>
                </div>
              )}
              <div className="mt-4">
                <dt className="mb-2 text-sm text-slate-500">Photos</dt>
                <RequestImageGallery images={(images ?? []) as ServiceRequestImage[]} />
              </div>
            </CardContent>
          </Card>

          {missionData && (
            <Card>
              <CardContent>
                <h2 className="text-sm font-semibold text-slate-900">Chronologie</h2>
                <div className="mt-4">
                  <MissionTimeline events={events} />
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          {canQuote && (
            <Card>
              <CardContent>
                <h2 className="mb-3 text-sm font-semibold text-slate-900">Envoyer un devis</h2>
                <CreateQuoteForm requestId={requestData.id} />
              </CardContent>
            </Card>
          )}

          {quotes.length > 0 && (
            <Card>
              <CardContent>
                <h2 className="mb-3 text-sm font-semibold text-slate-900">Devis envoyés</h2>
                <div className="space-y-3">
                  {quotes.map((quote) => (
                    <div
                      key={quote.id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">{formatXaf(quote.amount)}</p>
                        <p className="text-xs text-slate-500">{quote.quote_number}</p>
                      </div>
                      <QuoteStatusBadge status={quote.status} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {canAssign ? (
            <div>
              <h2 className="mb-3 text-sm font-semibold text-slate-900">
                Meilleurs profils ({matches.length})
              </h2>
              <MatchingResults requestId={requestData.id} results={matches} />
            </div>
          ) : (
            <Card>
              <CardContent>
                <h2 className="text-sm font-semibold text-slate-900">Affectation</h2>
                <p className="mt-2 text-sm text-slate-500">
                  Cette demande n&apos;est plus en attente d&apos;affectation.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
