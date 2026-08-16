import type { ReactNode } from "react";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { CLIENT_NAV_GROUPS } from "@/lib/constants";
import type { AppNotification } from "@/types";

const CLIENT_BOTTOM_NAV = [
  { label: "Accueil", href: "/client", icon: "dashboard" },
  { label: "Rechercher", href: "/client/trouver", icon: "search" },
  { label: "Demandes", href: "/client/demandes", icon: "documents" },
  { label: "Messages", href: "/client/messages", icon: "messages" },
  { label: "Profil", href: "/client/parametres", icon: "profile" },
] as const;

export default async function ClientLayout({ children }: { children: ReactNode }) {
  const profile = await requireRole("client", "/client");
  const supabase = await createClient();
  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("profile_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <DashboardShell
      navGroups={CLIENT_NAV_GROUPS}
      bottomNavItems={CLIENT_BOTTOM_NAV}
      roleLabel="Espace client"
      firstName={profile.first_name}
      lastName={profile.last_name}
      profileId={profile.id}
      notificationsHref="/client/notifications"
      initialNotifications={(notifications ?? []) as AppNotification[]}
    >
      {children}
    </DashboardShell>
  );
}
