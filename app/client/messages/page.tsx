import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getInitials, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Messages" };

interface ConversationRow {
  conversation_id: string;
  last_read_at: string | null;
  conversation: {
    id: string;
    mission_id: string;
    mission: {
      id: string;
      request: { title: string } | null;
      worker: { profile: { first_name: string; last_name: string } | null } | null;
    } | null;
  } | null;
}

export default async function ClientMessagesPage() {
  const profile = await requireRole("client", "/client/messages");
  const supabase = await createClient();

  const { data } = await supabase
    .from("conversation_participants")
    .select(
      "conversation_id, last_read_at, conversation:conversations(id, mission_id, mission:missions(id, request:service_requests(title), worker:workers(profile:profiles!workers_profile_id_fkey(first_name,last_name))))",
    )
    .eq("profile_id", profile.id);

  const rows = (data ?? []) as unknown as ConversationRow[];
  const conversationIds = rows.map((r) => r.conversation_id);

  const previews = new Map<string, { body: string; created_at: string }>();
  const unreadCounts = new Map<string, number>();

  if (conversationIds.length > 0) {
    const { data: messages } = await supabase
      .from("conversation_messages")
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Messages</h1>
        <p className="mt-1 text-sm text-slate-500">
          Vos échanges avec les professionnels, mission par mission.
        </p>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title="Aucune conversation pour le moment."
          description="Une conversation s'ouvre automatiquement dès qu'un professionnel est affecté à l'une de vos missions."
        />
      ) : (
        <Card>
          <div className="divide-y divide-slate-100">
            {rows.map((row) => {
              const worker = row.conversation?.mission?.worker?.profile;
              const title = row.conversation?.mission?.request?.title ?? "Mission";
              const preview = previews.get(row.conversation_id);
              const unread = unreadCounts.get(row.conversation_id) ?? 0;
              return (
                <Link
                  key={row.conversation_id}
                  href={`/client/messages/${row.conversation_id}`}
                  className="flex items-center gap-3 px-5 py-4 hover:bg-slate-50 sm:px-6"
                >
                  <div className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                    {worker ? getInitials(worker.first_name, worker.last_name) : "?"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {worker ? `${worker.first_name} ${worker.last_name}` : "Professionnel"}
                      </p>
                      {preview && (
                        <p className="flex-none text-xs text-slate-400">{formatDate(preview.created_at)}</p>
                      )}
                    </div>
                    <p className="truncate text-xs text-slate-500">{title}</p>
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
