import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { UploadDocumentForm } from "@/components/worker/upload-document-form";
import { DocumentRow } from "@/components/worker/document-row";
import type { WorkerDocument } from "@/types";

export const metadata: Metadata = { title: "Mes documents" };

export default async function WorkerDocumentsPage() {
  const profile = await requireRole("worker", "/worker/documents");
  const supabase = await createClient();

  const { data: worker } = await supabase
    .from("workers")
    .select("id")
    .eq("profile_id", profile.id)
    .single();

  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const { data: documents } = await supabase
    .from("worker_documents")
    .select("*")
    .eq("worker_id", worker.id)
    .order("uploaded_at", { ascending: false });

  const list = (documents ?? []) as WorkerDocument[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Mes documents</h1>
        <p className="mt-1 text-sm text-slate-500">
          Vos documents sont privés : ils ne sont jamais accessibles publiquement et ne sont
          consultables que par vous et l&apos;équipe NEYAM chargée de la vérification.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardContent>
              {list.length === 0 ? (
                <EmptyState
                  title="Vous n'avez encore envoyé aucun document."
                  description="Ajoutez votre pièce d'identité et votre CV pour pouvoir soumettre votre candidature."
                />
              ) : (
                list.map((document) => <DocumentRow key={document.id} document={document} />)
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Envoyer un document</h2>
            <div className="mt-4">
              <UploadDocumentForm />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
