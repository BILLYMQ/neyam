import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { VerificationStatusBadge } from "@/components/ui/status-badge";
import { ButtonLink } from "@/components/ui/button";
import { FavoriteToggleButton } from "@/components/client/favorite-toggle-button";
import { getInitials } from "@/lib/utils";
import { formatDate } from "@/lib/utils";
import type { Profile, Review, WorkerPublicProfile, WorkerSkillWithSkill } from "@/types";

export const metadata: Metadata = { title: "Profil du professionnel" };

interface ReviewWithReviewer extends Review {
  reviewer: Profile | null;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="text-amber-500" aria-label={`${rating} sur 5`}>
      {"★".repeat(Math.round(rating))}
      <span className="text-slate-200">{"★".repeat(5 - Math.round(rating))}</span>
    </span>
  );
}

export default async function ClientProfessionalProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireRole("client", "/client/trouver");
  const { id } = await params;
  const supabase = await createClient();

  const { data: profileRows } = await supabase.rpc("get_worker_public_profile", {
    p_worker_id: id,
  });

  const workerProfile = profileRows?.[0] as WorkerPublicProfile | undefined;

  if (!workerProfile) {
    notFound();
  }

  const [{ data: skillsData }, { data: reviewsData }, { data: favoriteRow }] = await Promise.all([
    supabase
      .from("worker_skills")
      .select("*, skill:skills(*)")
      .eq("worker_id", id)
      .order("is_primary", { ascending: false }),
    supabase
      .from("reviews")
      .select("*, reviewer:profiles!reviews_reviewer_profile_id_fkey(*)")
      .eq("reviewed_profile_id", workerProfile.profile_id)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("client_favorite_workers")
      .select("worker_id")
      .eq("client_id", profile.id)
      .eq("worker_id", id)
      .maybeSingle(),
  ]);

  const skills = (skillsData ?? []) as unknown as WorkerSkillWithSkill[];
  const reviews = (reviewsData ?? []) as unknown as ReviewWithReviewer[];

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-wrap items-start gap-4">
          <div className="flex h-16 w-16 flex-none items-center justify-center rounded-full bg-brand-100 text-lg font-semibold text-brand-700">
            {getInitials(workerProfile.first_name, "")}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-slate-900">{workerProfile.first_name}</h1>
              <VerificationStatusBadge status={workerProfile.verification_status} />
              {workerProfile.has_active_badge && (
                <Badge tone="blue">🛡️ Badge NEYAM vérifié</Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {workerProfile.professional_title || "Professionnel NEYAM"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {workerProfile.city || "Ville non renseignée"}
              {workerProfile.district ? `, ${workerProfile.district}` : ""}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {workerProfile.review_count > 0 ? (
                <span className="flex items-center gap-1.5 text-sm">
                  <StarRating rating={workerProfile.avg_rating ?? 0} />
                  <span className="text-slate-500">({workerProfile.review_count} avis)</span>
                </span>
              ) : (
                <span className="text-sm text-slate-500">Pas encore d&apos;avis</span>
              )}
              <span className="text-sm text-slate-500">
                {workerProfile.missions_completed} mission(s) terminée(s)
              </span>
              {workerProfile.years_experience !== null && (
                <span className="text-sm text-slate-500">
                  {workerProfile.years_experience} an(s) d&apos;expérience
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-none items-center gap-2">
            <FavoriteToggleButton workerId={id} initialFavorite={Boolean(favoriteRow)} className="static" />
            <ButtonLink href="/client/demander">Demander ce professionnel</ButtonLink>
          </div>
        </CardContent>
      </Card>

      {workerProfile.bio && (
        <Card>
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">À propos</h2>
            <p className="mt-2 text-sm text-slate-700">{workerProfile.bio}</p>
          </CardContent>
        </Card>
      )}

      {workerProfile.certifications.length > 0 && (
        <Card>
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Certifications actives</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {workerProfile.certifications.map((title) => (
                <Badge key={title} tone="green">
                  {title}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {skills.length > 0 && (
        <Card>
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Compétences</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {skills.map((skill) => (
                <Badge key={skill.id} tone={skill.is_primary ? "blue" : "slate"}>
                  {skill.skill.name}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent>
          <h2 className="text-sm font-semibold text-slate-900">Avis</h2>
          {reviews.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">Aucun avis pour le moment.</p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {reviews.map((review) => (
                <div key={review.id} className="py-3 first:pt-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-slate-900">
                      {review.reviewer ? review.reviewer.first_name : "Client NEYAM"}
                    </p>
                    <StarRating rating={review.rating} />
                  </div>
                  {review.comment && <p className="mt-1 text-sm text-slate-700">{review.comment}</p>}
                  <p className="mt-1 text-xs text-slate-500">{formatDate(review.created_at)}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
