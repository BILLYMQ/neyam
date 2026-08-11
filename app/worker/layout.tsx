import type { ReactNode } from "react";
import { requireRole } from "@/lib/auth/session";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { WORKER_NAV_ITEMS } from "@/lib/constants";

export default async function WorkerLayout({ children }: { children: ReactNode }) {
  const profile = await requireRole("worker", "/worker");

  return (
    <DashboardShell
      navItems={WORKER_NAV_ITEMS}
      roleLabel="Espace travailleur"
      firstName={profile.first_name}
      lastName={profile.last_name}
    >
      {children}
    </DashboardShell>
  );
}
