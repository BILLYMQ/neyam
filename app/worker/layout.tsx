import type { ReactNode } from "react";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { WORKER_NAV_GROUPS } from "@/lib/constants";
import type { AppNotification } from "@/types";

const WORKER_BOTTOM_NAV = [
  { label: "Accueil", href: "/worker", icon: "dashboard" },
  { label: "Missions", href: "/worker/missions", icon: "missions" },
  { label: "Disponibilité", href: "/worker/disponibilites", icon: "availability" },
  { label: "Messages", href: "/worker/messages", icon: "messages" },
  { label: "Profil", href: "/worker/profil", icon: "profile" },
] as const;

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
      navGroups={WORKER_NAV_GROUPS}
      bottomNavItems={WORKER_BOTTOM_NAV}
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
