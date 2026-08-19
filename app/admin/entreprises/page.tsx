import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { CompanyVerificationStatusBadge } from "@/components/ui/status-badge";
import type { Company } from "@/types";

export const metadata: Metadata = { title: "Entreprises" };

export default async function AdminCompaniesPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase.from("companies").select("*").order("created_at", { ascending: false });
  const companies = (data ?? []) as Company[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Entreprises</h1>
        <p className="mt-1 text-sm text-slate-500">Ensemble des entreprises inscrites sur NEYAM Emploi.</p>
      </div>

      {companies.length === 0 ? (
        <EmptyState title="Aucune entreprise inscrite pour le moment." />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {companies.map((company) => (
              <Link
                key={company.id}
                href={`/admin/entreprises/${company.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{company.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {company.industry || "Secteur non renseigné"} · {company.city || "Ville non renseignée"}
                  </p>
                </div>
                <CompanyVerificationStatusBadge status={company.verification_status} />
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
