import type { ReactNode } from "react";
import { requireRole } from "@/lib/auth/session";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { CLIENT_NAV_ITEMS } from "@/lib/constants";

export default async function ClientLayout({ children }: { children: ReactNode }) {
  const profile = await requireRole("client", "/client");

  return (
    <DashboardShell
      navItems={CLIENT_NAV_ITEMS}
      roleLabel="Espace client"
      firstName={profile.first_name}
      lastName={profile.last_name}
    >
      {children}
    </DashboardShell>
  );
}
