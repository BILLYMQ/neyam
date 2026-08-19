import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { resolveJobConversationLabels } from "@/lib/jobs/conversation-labels";
import { formatDate } from "@/lib/utils";
import type { JobConversationRelatedType } from "@/types";

export const metadata: Metadata = { title: "Messages emploi" };

interface ParticipantRow {
  conversation_id: string;
  last_read_at: string | null;
  job_conversations: { id: string; related_type: JobConversationRelatedType; related_id: string } | null;
}

export default async function WorkerMessagesEmploiPage() {
  const profile = await requireRole("worker", "/worker/messages-emploi");
  const supabase = await createClient();

  const { data } = await supabase
    .from("job_conversation_participants")
    .select("conversation_id, last_read_at, job_conversations(id, related_type, related_id)")
    .eq("profile_id", profile.id);

  const rows = (data ?? []) as unknown as ParticipantRow[];
  const conversationIds = rows.map((r) => r.conversation_id);

  const previews = new Map<string, { body: string; created_at: string }>();
  const unreadCounts = new Map<string, number>();

  if (conversationIds.length > 0) {
    const { data: messages } = await supabase
      .from("job_messages")
      .select("conversation_id, body, created_at")
      .in("conversation_id", conversationIds)
      .order("created_at", { ascending: false });

    for (const message of messages ?? []) {
      if (!previews.has(message.conversation_id)) {
        previews.set(message.conversation_id, { body: message.body, created_at: message.created_at });
      }
      const row = rows.find((r) => r.conversation_id === message.conversation_id);
      const lastRead = row?.last_read_at;
      if (!lastRead || new Date(message.created_at) > new Date(lastRead)) {
        unreadCounts.set(message.conversation_id, (unreadCounts.get(message.conversation_id) ?? 0) + 1);
      }
    }
  }

  const labels = await resolveJobConversationLabels(
    supabase,
    rows.filter((r) => r.job_conversations).map((r) => r.job_conversations!),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Messages emploi</h1>
        <p className="mt-1 text-sm text-slate-500">Vos échanges avec les entreprises, par candidature ou opportunité.</p>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title="Aucun message pour le moment."
          description="Une conversation s'ouvre dès qu'une entreprise ou vous-même en démarre une, à propos d'une candidature, d'un entretien ou d'une offre."
        />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {rows.map((row) => {
              const label = labels.get(row.conversation_id);
              const preview = previews.get(row.conversation_id);
              const unread = unreadCounts.get(row.conversation_id) ?? 0;
              return (
                <Link
                  key={row.conversation_id}
                  href={`/worker/messages-emploi/${row.conversation_id}`}
                  className="flex items-center gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {label?.subtitle || "Entreprise"}
                      </p>
                      {preview && <p className="flex-none text-xs text-slate-400">{formatDate(preview.created_at)}</p>}
                    </div>
                    <p className="truncate text-xs text-slate-500">{label?.title}</p>
                    {preview && <p className="mt-0.5 truncate text-sm text-slate-600">{preview.body}</p>}
                  </div>
                  {unread > 0 && (
                    <span className="flex h-5 min-w-[20px] flex-none items-center justify-center rounded-full bg-brand-600 px-1.5 text-[11px] font-semibold text-white">
                      {unread}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
