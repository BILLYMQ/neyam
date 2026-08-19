import type { Metadata } from "next";
import { requireCompanyContext } from "@/lib/auth/company";
import { createClient } from "@/lib/supabase/server";
import { NotificationList } from "@/components/notifications/notification-list";
import type { AppNotification } from "@/types";

export const metadata: Metadata = { title: "Notifications" };

export default async function EntrepriseNotificationsPage() {
  const ctx = await requireCompanyContext();
  const supabase = await createClient();

  const { data } = await supabase
    .from("notifications")
    .select("*")
    .eq("profile_id", ctx.profile.id)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Notifications</h1>
        <p className="mt-1 text-sm text-slate-500">
          Cliquez sur une notification pour la marquer comme lue.
        </p>
      </div>
      <NotificationList notifications={(data ?? []) as AppNotification[]} />
    </div>
  );
}
