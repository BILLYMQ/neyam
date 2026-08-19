import type { Metadata } from "next";
import { requireCompanyContext } from "@/lib/auth/company";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Messages" };

export default async function EntrepriseMessagesPage() {
  await requireCompanyContext();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Messages</h1>
        <p className="mt-1 text-sm text-slate-500">
          Échangez avec vos candidats une fois une candidature ou un entretien engagé.
        </p>
      </div>
      <EmptyState
        title="La messagerie NEYAM Emploi arrive bientôt."
        description="En attendant, utilisez les notes d'entretien et les messages de vos offres pour communiquer avec vos candidats. La messagerie mission-à-mission existante sera étendue au contexte recrutement dans une prochaine itération."
      />
    </div>
  );
}
