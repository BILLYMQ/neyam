import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { ConversationThread } from "@/components/messaging/conversation-thread";
import type { ConversationMessage } from "@/types";

export const metadata: Metadata = { title: "Conversation" };

interface ConversationDetail {
  id: string;
  mission_id: string;
  mission: {
    id: string;
    request: {
      title: string;
      client: { first_name: string; last_name: string } | null;
    } | null;
    worker: { profile: { first_name: string; last_name: string } | null } | null;
  } | null;
}

export default async function AdminConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();

  const { data: conversation } = await supabase
    .from("conversations")
    .select(
      "id, mission_id, mission:missions(id, request:service_requests(title, client:profiles(first_name,last_name)), worker:workers(profile:profiles!workers_profile_id_fkey(first_name,last_name)))",
    )
    .eq("id", id)
    .maybeSingle();

  if (!conversation) {
    notFound();
  }

  const conversationData = conversation as unknown as ConversationDetail;

  const { data: messages } = await supabase
    .from("conversation_messages")
    .select("*")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true });

  const client = conversationData.mission?.request?.client;
  const worker = conversationData.mission?.worker?.profile;
  const otherPartyName = [
    client ? `${client.first_name} ${client.last_name} (client)` : null,
    worker ? `${worker.first_name} ${worker.last_name} (pro)` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="space-y-4">
      <div>
        <Link href={`/admin/missions/${conversationData.mission_id}`} className="text-xs font-medium text-brand-600 hover:underline">
          &larr; Voir la mission
        </Link>
        <h1 className="mt-1 text-xl font-semibold text-slate-900">
          {conversationData.mission?.request?.title ?? "Conversation"}
        </h1>
      </div>

      <ConversationThread
        conversationId={id}
        currentProfileId={profile.id}
        initialMessages={(messages ?? []) as ConversationMessage[]}
        otherPartyName={otherPartyName || "Conversation"}
      />
    </div>
  );
}
