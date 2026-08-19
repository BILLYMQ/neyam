"use client";

import Link from "next/link";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteTalentListAction } from "@/lib/actions/recruiting-tools";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Profile, TalentList } from "@/types";

interface MemberPreview {
  worker_id: string;
  profile: Pick<Profile, "first_name" | "last_name">;
}

export function TalentListCard({ list, members }: { list: TalentList; members: MemberPreview[] }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleDelete() {
    startTransition(async () => {
      await deleteTalentListAction(list.id);
      router.refresh();
    });
  }

  return (
    <Card>
      <CardContent className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-900">{list.name}</p>
          <Button variant="ghost" size="sm" onClick={handleDelete} disabled={isPending}>
            {isPending ? "..." : "Supprimer"}
          </Button>
        </div>
        {members.length === 0 ? (
          <p className="text-sm text-slate-500">Aucun candidat dans cette liste.</p>
        ) : (
          <ul className="space-y-1">
            {members.map((m) => (
              <li key={m.worker_id} className="text-sm">
                <Link href={`/entreprise/candidats/${m.worker_id}`} className="text-slate-700 hover:text-brand-700">
                  {m.profile.first_name} {m.profile.last_name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
