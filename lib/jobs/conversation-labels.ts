import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import type { JobConversationRelatedType } from "@/types";

export interface ConversationLabel {
  title: string;
  subtitle: string;
}

/**
 * Résout un libellé lisible ("Mécanicien chez Garage X") pour une
 * conversation emploi, quel que soit son type d'entité liée. Regroupe les
 * conversations par type pour limiter le nombre de requêtes.
 */
export async function resolveJobConversationLabels(
  supabase: SupabaseClient<Database>,
  conversations: { id: string; related_type: JobConversationRelatedType; related_id: string }[],
): Promise<Map<string, ConversationLabel>> {
  const labels = new Map<string, ConversationLabel>();
  const byType = new Map<JobConversationRelatedType, string[]>();

  for (const c of conversations) {
    byType.set(c.related_type, [...(byType.get(c.related_type) ?? []), c.related_id]);
  }

  const applicationIds = byType.get("job_application") ?? [];
  const invitationIds = byType.get("job_invitation") ?? [];
  const interviewIds = byType.get("job_interview") ?? [];
  const offerIds = byType.get("job_offer") ?? [];
  const staffingCandidateIds = byType.get("staffing_request") ?? [];

  const [applications, invitations, interviews, offers, staffingCandidates] = await Promise.all([
    applicationIds.length > 0
      ? supabase.from("job_applications").select("id, job_post:job_posts(title, company:companies(name))").in("id", applicationIds)
      : Promise.resolve({ data: [] }),
    invitationIds.length > 0
      ? supabase.from("job_invitations").select("id, job_post:job_posts(title, company:companies(name))").in("id", invitationIds)
      : Promise.resolve({ data: [] }),
    interviewIds.length > 0
      ? supabase
          .from("job_interviews")
          .select("id, application:job_applications(job_post:job_posts(title, company:companies(name)))")
          .in("id", interviewIds)
      : Promise.resolve({ data: [] }),
    offerIds.length > 0
      ? supabase.from("job_offers").select("id, company:companies(name), application:job_applications(job_post:job_posts(title))").in("id", offerIds)
      : Promise.resolve({ data: [] }),
    staffingCandidateIds.length > 0
      ? supabase
          .from("staffing_candidates")
          .select("id, staffing_request:staffing_requests(title, company:companies(name))")
          .in("id", staffingCandidateIds)
      : Promise.resolve({ data: [] }),
  ]);

  for (const conv of conversations) {
    if (conv.related_type === "job_application") {
      const row = (applications.data as unknown as
        | { id: string; job_post: { title: string; company: { name: string } | null } | null }[]
        | null)?.find((r) => r.id === conv.related_id);
      labels.set(conv.id, {
        title: row?.job_post?.title ?? "Candidature",
        subtitle: row?.job_post?.company?.name ?? "",
      });
    } else if (conv.related_type === "job_invitation") {
      const row = (invitations.data as unknown as
        | { id: string; job_post: { title: string; company: { name: string } | null } | null }[]
        | null)?.find((r) => r.id === conv.related_id);
      labels.set(conv.id, {
        title: row?.job_post?.title ?? "Invitation",
        subtitle: row?.job_post?.company?.name ?? "",
      });
    } else if (conv.related_type === "job_interview") {
      const row = (interviews.data as unknown as
        | {
            id: string;
            application: { job_post: { title: string; company: { name: string } | null } | null } | null;
          }[]
        | null)?.find((r) => r.id === conv.related_id);
      labels.set(conv.id, {
        title: row?.application?.job_post?.title ?? "Entretien",
        subtitle: row?.application?.job_post?.company?.name ?? "",
      });
    } else if (conv.related_type === "job_offer") {
      const row = (offers.data as unknown as
        | {
            id: string;
            company: { name: string } | null;
            application: { job_post: { title: string } | null } | null;
          }[]
        | null)?.find((r) => r.id === conv.related_id);
      labels.set(conv.id, {
        title: row?.application?.job_post?.title ?? "Offre d'embauche",
        subtitle: row?.company?.name ?? "",
      });
    } else if (conv.related_type === "staffing_request") {
      const row = (staffingCandidates.data as unknown as
        | { id: string; staffing_request: { title: string; company: { name: string } | null } | null }[]
        | null)?.find((r) => r.id === conv.related_id);
      labels.set(conv.id, {
        title: row?.staffing_request?.title ?? "Placement",
        subtitle: row?.staffing_request?.company?.name ?? "",
      });
    }
  }

  return labels;
}
