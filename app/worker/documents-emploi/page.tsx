import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { UploadCandidateDocumentForm } from "@/components/jobs/upload-candidate-document-form";
import { CandidateDocumentRow } from "@/components/jobs/candidate-document-row";
import type { CandidateDocument } from "@/types";

export const metadata: Metadata = { title: "Mes documents emploi" };

export default async function WorkerDocumentsEmploiPage() {
  const profile = await requireRole("worker", "/worker/documents-emploi");
  const supabase = await createClient();

  const { data } = await supabase
    .from("candidate_documents")
    .select("*")
    .eq("applicant_id", profile.id)
    .order("created_at", { ascending: false });

  const documents = (data ?? []) as CandidateDocument[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Mes documents emploi</h1>
        <p className="mt-1 text-sm text-slate-500">
          CV, lettres de motivation, diplômes, certificats et références utilisés pour vos
          candidatures. Jamais votre CNI ou passeport ici — ces documents restent gérés dans{" "}
          <span className="font-medium">Mes documents</span> (vérification d&apos;identité NEYAM).
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardContent>
              {documents.length === 0 ? (
                <EmptyState
                  title="Aucun document ajouté."
                  description="Ajoutez votre CV pour pouvoir postuler aux offres d'emploi NEYAM."
                />
              ) : (
                documents.map((document) => (
                  <CandidateDocumentRow key={document.id} document={document} />
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Ajouter un document</h2>
            <div className="mt-4">
              <UploadCandidateDocumentForm />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
