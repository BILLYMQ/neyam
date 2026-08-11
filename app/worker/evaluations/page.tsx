import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/utils";
import type { Profile, Review } from "@/types";

export const metadata: Metadata = { title: "Évaluations" };

interface ReviewWithProfile extends Review {
  reviewer: Profile | null;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="text-amber-500" aria-label={`${rating} sur 5`}>
      {"★".repeat(rating)}
      <span className="text-slate-200">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

export default async function WorkerEvaluationsPage() {
  const profile = await requireRole("worker", "/worker/evaluations");
  const supabase = await createClient();

  const { data: worker } = await supabase
    .from("workers")
    .select("id")
    .eq("profile_id", profile.id)
    .single();

  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const [{ data: received }, { data: stats }] = await Promise.all([
    supabase
      .from("reviews")
      .select("*, reviewer:profiles!reviews_reviewer_profile_id_fkey(*)")
      .eq("reviewed_profile_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase.rpc("worker_rating_stats", { p_worker_id: worker.id }),
  ]);

  const reviews = (received ?? []) as unknown as ReviewWithProfile[];
  const workerStats = stats?.[0] as { avg_rating: number; review_count: number } | undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Évaluations reçues</h1>
        <p className="mt-1 text-sm text-slate-500">
          Les avis de vos clients après une mission terminée.
        </p>
      </div>

      {workerStats && workerStats.review_count > 0 && (
        <Card>
          <CardContent className="flex items-center gap-4">
            <p className="text-3xl font-semibold text-slate-900">
              {workerStats.avg_rating.toFixed(1)}
            </p>
            <div>
              <StarRating rating={Math.round(workerStats.avg_rating)} />
              <p className="mt-1 text-xs text-slate-500">{workerStats.review_count} avis au total</p>
            </div>
          </CardContent>
        </Card>
      )}

      {reviews.length === 0 ? (
        <EmptyState
          title="Aucune évaluation pour le moment."
          description="Les avis apparaîtront ici après vos premières missions terminées et payées."
        />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {reviews.map((review) => (
              <div key={review.id} className="px-5 py-4 sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    {review.reviewer ? `${review.reviewer.first_name} ${review.reviewer.last_name}` : "Client"}
                  </p>
                  <StarRating rating={review.rating} />
                </div>
                {review.comment && <p className="mt-2 text-sm text-slate-700">{review.comment}</p>}
                <p className="mt-2 text-xs text-slate-500">{formatDate(review.created_at)}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
