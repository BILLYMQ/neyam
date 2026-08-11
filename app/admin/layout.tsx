import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/auth/session";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ADMIN_NAV_ITEMS } from "@/lib/constants";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const profile = await requireAdmin();

  return (
    <DashboardShell
      navItems={ADMIN_NAV_ITEMS}
      roleLabel="Administration NEYA"
      firstName={profile.first_name}
      lastName={profile.last_name}
    >
      {children}
    </DashboardShell>
  );
}
