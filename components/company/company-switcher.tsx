"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { switchActiveCompanyAction } from "@/lib/actions/company-context";
import type { CompanyMembership } from "@/lib/auth/company";

export function CompanySwitcher({
  activeCompanyId,
  memberships,
}: {
  activeCompanyId: string;
  memberships: CompanyMembership[];
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  if (memberships.length <= 1) return null;

  function handleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const companyId = event.target.value;
    startTransition(async () => {
      const result = await switchActiveCompanyAction(companyId);
      if (result.success) {
        router.refresh();
      }
    });
  }

  return (
    <div className="mb-4 flex items-center gap-2 rounded-lg border border-neyam-border bg-slate-50 px-3 py-2">
      <span className="text-xs font-medium text-slate-500">Entreprise active</span>
      <select
        value={activeCompanyId}
        onChange={handleChange}
        disabled={isPending}
        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
      >
        {memberships.map((m) => (
          <option key={m.companyId} value={m.companyId}>
            {m.company.name}
          </option>
        ))}
      </select>
    </div>
  );
}
