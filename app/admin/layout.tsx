import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ADMIN_NAV_GROUPS } from "@/lib/constants";
import type { AppNotification } from "@/types";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const profile = await requireAdmin();
  const supabase = await createClient();
  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("profile_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <DashboardShell
      navGroups={ADMIN_NAV_GROUPS}
      roleLabel="Administration NEYAM"
      firstName={profile.first_name}
      lastName={profile.last_name}
      profileId={profile.id}
      notificationsHref="/admin/notifications"
      initialNotifications={(notifications ?? []) as AppNotification[]}
    >
      {children}
    </DashboardShell>
  );
}
