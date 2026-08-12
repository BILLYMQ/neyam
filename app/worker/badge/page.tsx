import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { BadgeStatusBadge, PhysicalCardStatusBadge } from "@/components/ui/status-badge";
import { generateQrCodeDataUrl } from "@/lib/qrcode";
import { getSiteUrl } from "@/lib/site-url";
import { ELIGIBILITY_REASON_LABELS } from "@/lib/constants";
import { formatDate, getInitials } from "@/lib/utils";
import type { EligibilityResult, WorkerBadge } from "@/types";

export const metadata: Metadata = { title: "Mon badge" };

export default async function WorkerBadgePage() {
  const profile = await requireRole("worker", "/worker/badge");
  const supabase = await createClient();

  const { data: worker } = await supabase
    .from("workers")
    .select("id, professional_title")
    .eq("profile_id", profile.id)
    .single();
  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const [{ data: badgeData }, { data: eligibilityData }] = await Promise.all([
    supabase.from("worker_badges").select("*").eq("worker_id", worker.id).maybeSingle(),
    supabase.rpc("evaluate_badge_eligibility", { p_worker_id: worker.id }),
  ]);

  const badge = badgeData as WorkerBadge | null;
  const eligibility = (eligibilityData?.[0] as EligibilityResult | undefined) ?? { eligible: false, reasons: [] };

  const isActive = badge?.status === "active";

  let qrDataUrl: string | null = null;
  if (badge) {
    const siteUrl = await getSiteUrl();
    qrDataUrl = await generateQrCodeDataUrl(`${siteUrl}/verifier/badge/${badge.verification_token}`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Mon badge professionnel</h1>
        <p className="mt-1 text-sm text-slate-500">
          Votre carte professionnelle numérique NEYA, vérifiable par QR Code.
        </p>
      </div>

      {badge ? (
        <div className="mx-auto max-w-sm rounded-2xl border border-slate-200 bg-gradient-to-br from-brand-800 to-brand-950 p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold uppercase tracking-wide text-brand-200">NEYA</span>
            <BadgeStatusBadge status={badge.status} />
          </div>

          <div className="mt-6 flex items-center gap-4">
            {badge.photo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={badge.photo_url} alt="" className="h-16 w-16 rounded-full object-cover" />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-lg font-semibold">
                {getInitials(profile.first_name, profile.last_name)}
              </div>
            )}
            <div>
              <p className="text-lg font-semibold">
                {profile.first_name} {profile.last_name}
              </p>
              <p className="text-sm text-brand-200">{worker.professional_title || "Professionnel NEYA"}</p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between text-sm">
            <div>
              <p className="text-brand-300">Numéro NEYA</p>
              <p className="font-medium">{badge.badge_number}</p>
            </div>
            {badge.issued_at && (
              <div className="text-right">
                <p className="text-brand-300">Membre depuis</p>
                <p className="font-medium">{formatDate(badge.issued_at)}</p>
              </div>
            )}
          </div>

          {qrDataUrl && (
            <div className="mt-6 flex justify-center rounded-xl bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrDataUrl} alt="QR Code de vérification du badge" className="h-28 w-28" />
            </div>
          )}
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-10">
            <p className="text-sm font-medium text-slate-700">Vous n&apos;avez pas encore de badge NEYA.</p>
            <p className="mt-1 text-sm text-slate-500">
              Le badge est émis par un administrateur une fois toutes les conditions remplies.
            </p>
          </CardContent>
        </Card>
      )}

      {!isActive && (
        <Card>
          <CardContent>
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Éligibilité au badge</h2>
            <ul className="space-y-2 text-sm">
              {[
                { key: "worker_not_verified", label: "Identité vérifiée" },
                { key: "account_not_active", label: "Compte actif" },
                { key: "general_training_not_certified", label: "Formation générale NEYA certifiée" },
              ].map((item) => {
                const failed = eligibility.reasons.includes(item.key);
                return (
                  <li key={item.key} className="flex items-center gap-2">
                    <span className={failed ? "text-slate-300" : "text-emerald-600"}>{failed ? "○" : "✓"}</span>
                    <span className={failed ? "text-slate-500" : "text-slate-800"}>{item.label}</span>
                  </li>
                );
              })}
            </ul>
            {eligibility.reasons.includes("badge_already_active") && (
              <p className="mt-3 text-xs text-amber-600">
                {ELIGIBILITY_REASON_LABELS.badge_already_active}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {badge && (
        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Carte physique</h2>
              <PhysicalCardStatusBadge status={badge.physical_status} />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
