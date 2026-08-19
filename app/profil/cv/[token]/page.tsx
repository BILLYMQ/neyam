import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/ui/logo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ token: string }>;
}): Promise<Metadata> {
  const { token } = await params;
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_public_cv", { p_token: token }).maybeSingle();

  return { title: data ? `CV — ${data.first_name} ${data.last_name}` : "CV introuvable" };
}

export default async function PublicCvPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const supabase = await createClient();

  const [{ data: profile }, { data: skills }, { data: experiences }, { data: education }] = await Promise.all([
    supabase.rpc("get_public_cv", { p_token: token }).maybeSingle(),
    supabase.rpc("get_public_cv_skills", { p_token: token }),
    supabase.rpc("get_public_cv_experiences", { p_token: token }),
    supabase.rpc("get_public_cv_education", { p_token: token }),
  ]);

  if (!profile) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-neyam-surface py-10">
      <Container className="max-w-2xl">
        <div className="mb-6 flex justify-center">
          <Logo size={32} />
        </div>
        <Card>
          <CardContent className="space-y-6">
            <div>
              <h1 className="text-xl font-semibold text-slate-900">
                {profile.first_name} {profile.last_name}
              </h1>
              {profile.professional_title && <p className="text-sm text-slate-600">{profile.professional_title}</p>}
              <p className="mt-1 text-xs text-slate-500">
                {profile.city}
                {profile.years_experience !== null && ` · ${profile.years_experience} an(s) d'expérience`}
              </p>
            </div>

            {profile.bio && <p className="text-sm text-slate-700">{profile.bio}</p>}

            {(skills ?? []).length > 0 && (
              <div>
                <h2 className="mb-2 text-sm font-semibold text-slate-900">Compétences</h2>
                <div className="flex flex-wrap gap-2">
                  {(skills ?? []).map((s) => (
                    <Badge key={s.skill_name} tone={s.is_primary ? "blue" : "slate"}>
                      {s.skill_name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {(experiences ?? []).length > 0 && (
              <div>
                <h2 className="mb-2 text-sm font-semibold text-slate-900">Expérience</h2>
                <div className="space-y-2">
                  {(experiences ?? []).map((e, i) => (
                    <div key={i}>
                      <p className="text-sm font-medium text-slate-900">{e.job_title}</p>
                      <p className="text-sm text-slate-600">{e.company_name}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(education ?? []).length > 0 && (
              <div>
                <h2 className="mb-2 text-sm font-semibold text-slate-900">Formation</h2>
                <div className="space-y-2">
                  {(education ?? []).map((e, i) => (
                    <div key={i}>
                      <p className="text-sm font-medium text-slate-900">{e.qualification}</p>
                      <p className="text-sm text-slate-600">{e.institution}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="border-t border-slate-100 pt-4 text-xs text-slate-400">
              Profil professionnel NEYAM, partagé volontairement par son titulaire.
            </p>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}
