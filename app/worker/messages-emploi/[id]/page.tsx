import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { JobConversationThread } from "@/components/jobs/job-conversation-thread";
import { resolveJobConversationLabels } from "@/lib/jobs/conversation-labels";
import type { JobConversationRelatedType, JobMessage } from "@/types";

export const metadata: Metadata = { title: "Conversation" };

export default async function WorkerJobConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await requireRole("worker", `/worker/messages-emploi/${id}`);
  const supabase = await createClient();

  const { data: conversation } = await supabase
    .from("job_conversations")
    .select("id, related_type, related_id")
    .eq("id", id)
    .maybeSingle();

  if (!conversation) {
    notFound();
  }

  const { data: messages } = await supabase
    .from("job_messages")
    .select("*")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true });

  const labels = await resolveJobConversationLabels(supabase, [
    conversation as { id: string; related_type: JobConversationRelatedType; related_id: string },
  ]);
  const label = labels.get(id);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">{label?.subtitle || "Conversation"}</h1>
        <p className="mt-1 text-sm text-slate-500">{label?.title}</p>
      </div>
      <JobConversationThread
        conversationId={id}
        currentProfileId={profile.id}
        initialMessages={(messages ?? []) as JobMessage[]}
        otherPartyName={label?.subtitle || "Entreprise"}
      />
    </div>
  );
}
