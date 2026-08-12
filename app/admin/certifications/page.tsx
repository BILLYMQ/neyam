import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { CertificationForm } from "@/components/admin/certification-form";
import type { Certification, Skill } from "@/types";

export const metadata: Metadata = { title: "Certifications" };

export default async function AdminCertificationsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: certificationsData }, { data: skillsData }] = await Promise.all([
    supabase.from("certifications").select("*").order("title"),
    supabase.from("skills").select("*").eq("is_active", true).order("name"),
  ]);

  const certifications = (certificationsData ?? []) as Certification[];
  const skills = (skillsData ?? []) as Skill[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Certifications</h1>
        <p className="mt-1 text-sm text-slate-500">
          Définitions de certifications NEYAM — le lien avec une formation se fait depuis la fiche formation.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {certifications.length === 0 ? (
            <EmptyState title="Aucune certification créée pour le moment." />
          ) : (
            <Card>
              <div className="divide-y divide-slate-100">
                {certifications.map((cert) => (
                  <div key={cert.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{cert.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {cert.code} · {cert.validity_months ? `Valable ${cert.validity_months} mois` : "N'expire jamais"}
                      </p>
                    </div>
                    <Badge tone={cert.is_active ? "green" : "slate"}>{cert.is_active ? "Active" : "Inactive"}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        <Card className="h-fit">
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Nouvelle certification</h2>
            <div className="mt-4">
              <CertificationForm skills={skills} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
