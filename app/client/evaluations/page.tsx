import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/utils";
import type { Profile, Review } from "@/types";

export const metadata: Metadata = { title: "Évaluations" };

interface ReviewWithProfile extends Review {
  reviewer: Profile | null;
  reviewed: Profile | null;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="text-amber-500" aria-label={`${rating} sur 5`}>
      {"★".repeat(rating)}
      <span className="text-slate-200">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

function ReviewList({ reviews, nameFor }: { reviews: ReviewWithProfile[]; nameFor: (review: ReviewWithProfile) => string }) {
  if (reviews.length === 0) {
    return <EmptyState title="Aucune évaluation pour le moment." />;
  }

  return (
    <Card>
      <div className="divide-y divide-slate-100">
        {reviews.map((review) => (
          <div key={review.id} className="px-5 py-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-slate-900">{nameFor(review)}</p>
              <StarRating rating={review.rating} />
            </div>
            {review.comment && <p className="mt-2 text-sm text-slate-700">{review.comment}</p>}
            <p className="mt-2 text-xs text-slate-500">{formatDate(review.created_at)}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default async function ClientEvaluationsPage() {
  const profile = await requireRole("client", "/client/evaluations");
  const supabase = await createClient();

  const [{ data: given }, { data: received }] = await Promise.all([
    supabase
      .from("reviews")
      .select("*, reviewed:profiles!reviews_reviewed_profile_id_fkey(*)")
      .eq("reviewer_profile_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("reviews")
      .select("*, reviewer:profiles!reviews_reviewer_profile_id_fkey(*)")
      .eq("reviewed_profile_id", profile.id)
      .order("created_at", { ascending: false }),
  ]);

  const givenReviews = (given ?? []) as unknown as ReviewWithProfile[];
  const receivedReviews = (received ?? []) as unknown as ReviewWithProfile[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Évaluations</h1>
        <p className="mt-1 text-sm text-slate-500">
          Vos avis donnés aux professionnels et les avis reçus après vos missions.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Avis donnés</h2>
        <ReviewList
          reviews={givenReviews}
          nameFor={(r) => (r.reviewed ? `${r.reviewed.first_name} ${r.reviewed.last_name}` : "Professionnel")}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Avis reçus</h2>
        <ReviewList
          reviews={receivedReviews}
          nameFor={(r) => (r.reviewer ? `${r.reviewer.first_name} ${r.reviewer.last_name}` : "Professionnel")}
        />
      </section>
    </div>
  );
}
