import type { Metadata } from "next";
import { requireCompanyContext } from "@/lib/auth/company";
import { createClient } from "@/lib/supabase/server";
import { EmptyState } from "@/components/ui/empty-state";
import { TalentListCard } from "@/components/company/talent-list-card";
import type { Profile, TalentList } from "@/types";

export const metadata: Metadata = { title: "Listes de talents" };

export default async function TalentListsPage() {
  const ctx = await requireCompanyContext();
  const supabase = await createClient();

  const { data: lists } = await supabase
    .from("talent_lists")
    .select("*")
    .eq("company_id", ctx.companyId)
    .order("created_at", { ascending: false });

  const listList = (lists ?? []) as TalentList[];
  const listIds = listList.map((l) => l.id);

  const { data: members } =
    listIds.length > 0
      ? await supabase
          .from("talent_list_members")
          .select("list_id, worker_id, worker:workers(profile:profiles(first_name, last_name))")
          .in("list_id", listIds)
      : { data: [] };

  const membersByList = new Map<
    string,
    { worker_id: string; profile: Pick<Profile, "first_name" | "last_name"> }[]
  >();
  for (const m of (members ?? []) as unknown as {
    list_id: string;
    worker_id: string;
    worker: { profile: Pick<Profile, "first_name" | "last_name"> };
  }[]) {
    const list = membersByList.get(m.list_id) ?? [];
    list.push({ worker_id: m.worker_id, profile: m.worker.profile });
    membersByList.set(m.list_id, list);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Listes de talents</h1>
        <p className="mt-1 text-sm text-slate-500">
          Regroupez vos candidats par catégorie (« Candidats prioritaires », « Mécaniciens »...).
        </p>
      </div>

      {listList.length === 0 ? (
        <EmptyState
          title="Aucune liste créée."
          description="Créez une liste depuis la recherche de candidats en cliquant sur « + Liste »."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {listList.map((list) => (
            <TalentListCard key={list.id} list={list} members={membersByList.get(list.id) ?? []} />
          ))}
        </div>
      )}
    </div>
  );
}
