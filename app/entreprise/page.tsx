import type { Metadata } from "next";
import { requireCompanyContext } from "@/lib/auth/company";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { CompanyVerificationStatusBadge } from "@/components/ui/status-badge";

export const metadata: Metadata = { title: "Tableau de bord entreprise" };

export default async function EntrepriseDashboardPage() {
  const ctx = await requireCompanyContext();
  const supabase = await createClient();

  const [{ count: jobCount }, { count: publishedCount }, { count: applicationCount }, { count: pendingInterviews }] =
    await Promise.all([
      supabase.from("job_posts").select("id", { count: "exact", head: true }).eq("company_id", ctx.companyId),
      supabase
        .from("job_posts")
        .select("id", { count: "exact", head: true })
        .eq("company_id", ctx.companyId)
        .eq("status", "published"),
      supabase
        .from("job_applications")
        .select("id, job_post:job_posts!inner(company_id)", { count: "exact", head: true })
        .eq("job_post.company_id", ctx.companyId),
      supabase
        .from("job_interviews")
        .select("id, application:job_applications!inner(job_post:job_posts!inner(company_id))", {
          count: "exact",
          head: true,
        })
        .eq("status", "proposed")
        .eq("application.job_post.company_id", ctx.companyId),
    ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">{ctx.company.name}</h1>
        <p className="mt-1 text-sm text-slate-500">Tableau de bord NEYAM Emploi</p>
      </div>

      {ctx.company.verification_status !== "verified" && (
        <Alert variant={ctx.company.verification_status === "rejected" ? "error" : "info"}>
          <div className="flex items-center gap-2">
            <span>Statut de vérification :</span>
            <CompanyVerificationStatusBadge status={ctx.company.verification_status} />
          </div>
          {ctx.company.verification_status === "pending" && (
            <p className="mt-1 text-sm">
              Un administrateur NEYAM doit vérifier votre entreprise avant que vous puissiez publier
              des offres.
            </p>
          )}
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent>
            <p className="text-xs font-medium uppercase text-slate-500">Offres au total</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{jobCount ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-xs font-medium uppercase text-slate-500">Offres publiées</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{publishedCount ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-xs font-medium uppercase text-slate-500">Candidatures reçues</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{applicationCount ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-xs font-medium uppercase text-slate-500">Entretiens à confirmer</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{pendingInterviews ?? 0}</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/entreprise/offres/nouvelle">Publier une offre</ButtonLink>
        <ButtonLink href="/entreprise/candidats" variant="outline">
          Rechercher des candidats
        </ButtonLink>
        <ButtonLink href="/entreprise/placements" variant="outline">
          Demander un placement
        </ButtonLink>
      </div>
    </div>
  );
}
