import type { ReactNode } from "react";
import { getCompanyContext } from "@/lib/auth/company";
import { createClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { CreateCompanyOnboarding } from "@/components/company/create-company-onboarding";
import { CompanySwitcher } from "@/components/company/company-switcher";
import { COMPANY_NAV_GROUPS } from "@/lib/constants";
import type { AppNotification } from "@/types";

export default async function EntrepriseLayout({ children }: { children: ReactNode }) {
  const ctx = await getCompanyContext();

  if (!ctx) {
    return <CreateCompanyOnboarding />;
  }

  const supabase = await createClient();
  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("profile_id", ctx.profile.id)
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <DashboardShell
      navGroups={COMPANY_NAV_GROUPS}
      roleLabel={`Espace entreprise — ${ctx.company.name}`}
      firstName={ctx.profile.first_name}
      lastName={ctx.profile.last_name}
      profileId={ctx.profile.id}
      notificationsHref="/entreprise/notifications"
      initialNotifications={(notifications ?? []) as AppNotification[]}
    >
      <CompanySwitcher activeCompanyId={ctx.companyId} memberships={ctx.memberships} />
      {children}
    </DashboardShell>
  );
}
