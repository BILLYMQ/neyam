import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { ConversationThread } from "@/components/messaging/conversation-thread";
import type { ConversationMessage } from "@/types";

export const metadata: Metadata = { title: "Conversation" };

interface ConversationDetail {
  id: string;
  mission_id: string;
  mission: {
    id: string;
    request_id: string;
    request: { title: string } | null;
    worker: { profile: { first_name: string; last_name: string } | null } | null;
  } | null;
}

export default async function ClientConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireRole("client", "/client/messages");
  const { id } = await params;
  const supabase = await createClient();

  const { data: participant } = await supabase
    .from("conversation_participants")
    .select("conversation_id")
    .eq("conversation_id", id)
    .eq("profile_id", profile.id)
    .maybeSingle();

  if (!participant) {
    notFound();
  }

  const { data: conversation } = await supabase
    .from("conversations")
    .select(
      "id, mission_id, mission:missions(id, request_id, request:service_requests(title), worker:workers(profile:profiles!workers_profile_id_fkey(first_name,last_name)))",
    )
    .eq("id", id)
    .single();

  const conversationData = conversation as unknown as ConversationDetail | null;

  const { data: messages } = await supabase
    .from("conversation_messages")
    .select("*")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true });

  const worker = conversationData?.mission?.worker?.profile;
  const otherPartyName = worker ? `${worker.first_name} ${worker.last_name}` : "Professionnel";

  return (
    <div className="space-y-4">
      <div>
        <Link href="/client/messages" className="text-xs font-medium text-brand-600 hover:underline">
          &larr; Toutes les conversations
        </Link>
        <h1 className="mt-1 text-xl font-semibold text-slate-900">
          {conversationData?.mission?.request?.title ?? "Conversation"}
        </h1>
        {conversationData?.mission?.request_id && (
          <Link
            href={`/client/demandes/${conversationData.mission.request_id}`}
            className="text-xs text-slate-500 hover:underline"
          >
            Voir la demande liée
          </Link>
        )}
      </div>

      <ConversationThread
        conversationId={id}
        currentProfileId={profile.id}
        initialMessages={(messages ?? []) as ConversationMessage[]}
        otherPartyName={otherPartyName}
      />
    </div>
  );
}
