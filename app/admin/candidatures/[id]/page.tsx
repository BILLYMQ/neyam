import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { VerificationStatusBadge, DocumentStatusBadge } from "@/components/ui/status-badge";
import { CandidateReviewForm } from "@/components/admin/candidate-review-form";
import { ViewDocumentButton } from "@/components/admin/view-document-button";
import { DocumentReviewForm } from "@/components/admin/document-review-form";
import { DOCUMENT_TYPE_LABELS, SKILL_LEVEL_LABELS } from "@/lib/constants";
import { formatDate, getInitials } from "@/lib/utils";
import type { Profile, Worker, WorkerDocument, WorkerSkillWithSkill } from "@/types";

export const metadata: Metadata = { title: "Détail de la candidature" };

interface WorkerWithProfile extends Worker {
  profile: Profile;
}

export default async function AdminCandidateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();

  const { data: worker } = await supabase
    .from("workers")
    .select("*, profile:profiles!workers_profile_id_fkey(*)")
    .eq("id", id)
    .single();

  if (!worker) {
    notFound();
  }

  const candidate = worker as unknown as WorkerWithProfile;

  const [{ data: skills }, { data: documents }] = await Promise.all([
    supabase.from("worker_skills").select("*, skill:skills(*)").eq("worker_id", id),
    supabase.from("worker_documents").select("*").eq("worker_id", id).order("uploaded_at"),
  ]);

  const skillList = (skills ?? []) as unknown as WorkerSkillWithSkill[];
  const documentList = (documents ?? []) as WorkerDocument[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-lg font-semibold text-brand-700">
            {getInitials(candidate.profile?.first_name ?? "", candidate.profile?.last_name ?? "")}
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              {candidate.profile?.first_name} {candidate.profile?.last_name}
            </h1>
            <p className="text-sm text-slate-500">
              {candidate.professional_title || "Titre professionnel non renseigné"}
            </p>
          </div>
        </div>
        <VerificationStatusBadge status={candidate.verification_status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardContent>
              <h2 className="text-sm font-semibold text-slate-900">Informations personnelles</h2>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-slate-500">Email</dt>
                  <dd className="mt-0.5 text-slate-900">{candidate.profile?.email}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Téléphone</dt>
                  <dd className="mt-0.5 text-slate-900">{candidate.profile?.phone || "—"}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Ville</dt>
                  <dd className="mt-0.5 text-slate-900">{candidate.profile?.city || "—"}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Quartier</dt>
                  <dd className="mt-0.5 text-slate-900">{candidate.profile?.district || "—"}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Expérience</dt>
                  <dd className="mt-0.5 text-slate-900">
                    {candidate.years_experience !== null ? `${candidate.years_experience} an(s)` : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Candidature déposée le</dt>
                  <dd className="mt-0.5 text-slate-900">{formatDate(candidate.created_at)}</dd>
                </div>
              </dl>
              {candidate.bio && (
                <div className="mt-4">
                  <dt className="text-sm text-slate-500">Biographie</dt>
                  <dd className="mt-1 text-sm text-slate-700">{candidate.bio}</dd>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h2 className="text-sm font-semibold text-slate-900">Compétences</h2>
              {skillList.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">Aucune compétence renseignée.</p>
              ) : (
                <ul className="mt-4 space-y-2">
                  {skillList.map((skill) => (
                    <li key={skill.id} className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-slate-900">{skill.skill.name}</span>
                      <span className="text-slate-500">
                        · {SKILL_LEVEL_LABELS[skill.experience_level]}
                      </span>
                      {skill.is_primary && <Badge tone="blue">Principale</Badge>}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h2 className="text-sm font-semibold text-slate-900">Documents</h2>
              {documentList.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">Aucun document envoyé.</p>
              ) : (
                <div className="mt-4 space-y-4">
                  {documentList.map((document) => (
                    <div
                      key={document.id}
                      className="flex flex-col gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {DOCUMENT_TYPE_LABELS[document.document_type]}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <DocumentStatusBadge status={document.status} />
                          <span className="text-xs text-slate-400">
                            {formatDate(document.uploaded_at)}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <ViewDocumentButton documentId={document.id} />
                        {document.status === "pending" && (
                          <DocumentReviewForm documentId={document.id} />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Décision</h2>
            <p className="mt-1 text-sm text-slate-500">
              Validez, refusez ou demandez des corrections sur cette candidature.
            </p>
            <div className="mt-4">
              <CandidateReviewForm workerId={candidate.id} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
