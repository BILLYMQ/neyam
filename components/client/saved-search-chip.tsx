"use client";

import Link from "next/link";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteSavedSearchAction } from "@/lib/actions/saved-searches";

export function SavedSearchChip({ id, name, href }: { id: string; name: string; href: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleDelete(event: React.MouseEvent) {
    event.preventDefault();
    startTransition(async () => {
      await deleteSavedSearchAction(id);
      router.refresh();
    });
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white py-1 pl-3 pr-1.5 text-xs">
      <Link href={href} className="font-medium text-slate-700 hover:text-brand-600">
        {name}
      </Link>
      <button
        type="button"
        onClick={handleDelete}
        disabled={isPending}
        aria-label={`Supprimer la recherche « ${name} »`}
        className="flex h-4 w-4 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
      >
        ×
      </button>
    </span>
  );
}
