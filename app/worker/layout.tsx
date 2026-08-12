import type { ReactNode } from "react";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { WORKER_NAV_ITEMS } from "@/lib/constants";
import type { AppNotification } from "@/types";

export default async function WorkerLayout({ children }: { children: ReactNode }) {
  const profile = await requireRole("worker", "/worker");
  const supabase = await createClient();
  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("profile_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <DashboardShell
      navItems={WORKER_NAV_ITEMS}
      roleLabel="Espace travailleur"
      firstName={profile.first_name}
      lastName={profile.last_name}
      profileId={profile.id}
      notificationsHref="/worker/notifications"
      initialNotifications={(notifications ?? []) as AppNotification[]}
    >
      {children}
    </DashboardShell>
  );
}
