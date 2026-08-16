import Link from "next/link";
import { NavIcon } from "@/components/dashboard/nav-icon";
import type { NavIconKey } from "@/lib/constants";

export interface QuickAction {
  label: string;
  href: string;
  icon: NavIconKey;
}

export function QuickActions({ actions }: { actions: readonly QuickAction[] }) {
  return (
    <div className="flex flex-wrap gap-3">
      {actions.map((action) => (
        <Link
          key={action.href}
          href={action.href}
          className="flex items-center gap-2 rounded-lg border border-neyam-border bg-white px-4 py-2.5 text-sm font-medium text-neyam-text shadow-sm transition-colors hover:border-brand-300 hover:bg-brand-50"
        >
          <NavIcon icon={action.icon} className="text-brand-600" />
          {action.label}
        </Link>
      ))}
    </div>
  );
}
