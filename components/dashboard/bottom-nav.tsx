"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavIcon } from "@/components/dashboard/nav-icon";
import { cn } from "@/lib/utils";
import type { NavIconKey } from "@/lib/constants";

export interface BottomNavItem {
  label: string;
  href: string;
  icon: NavIconKey;
}

export function BottomNav({ items }: { items: readonly BottomNavItem[] }) {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-neyam-border bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
              active ? "text-brand-600" : "text-slate-400",
            )}
          >
            <NavIcon icon={item.icon} className={active ? "text-brand-600" : "text-slate-400"} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
