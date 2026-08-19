import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { resolveJobConversationLabels } from "@/lib/jobs/conversation-labels";
import { formatDate } from "@/lib/utils";
import type { JobConversationRelatedType } from "@/types";

export const metadata: Metadata = { title: "Conversations emploi" };

export default async function AdminJobConversationsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data: conversations } = await supabase
    .from("job_conversations")
    .select("id, related_type, related_id, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  const list = (conversations ?? []) as { id: string; related_type: JobConversationRelatedType; related_id: string; created_at: string }[];
  const labels = await resolveJobConversationLabels(supabase, list);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Conversations emploi</h1>
        <p className="mt-1 text-sm text-slate-500">
          Accès réservé à la modération, aux litiges et aux enquêtes de sécurité — chaque
          consultation est journalisée.
        </p>
      </div>

      {list.length === 0 ? (
        <EmptyState title="Aucune conversation." />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {list.map((c) => {
              const label = labels.get(c.id);
              return (
                <Link
                  key={c.id}
                  href={`/admin/conversations-emploi/${c.id}`}
                  className="flex items-center justify-between px-5 py-4 hover:bg-slate-50 sm:px-6"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{label?.title}</p>
                    <p className="text-xs text-slate-500">{label?.subtitle}</p>
                  </div>
                  <p className="text-xs text-slate-400">{formatDate(c.created_at)}</p>
                </Link>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
