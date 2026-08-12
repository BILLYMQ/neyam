import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate, getInitials } from "@/lib/utils";
import type { AuditLog, LoginHistoryEntry, Profile } from "@/types";

export const metadata: Metadata = { title: "Historique" };

interface AuditLogWithActor extends AuditLog {
  actor: Profile | null;
}

interface LoginHistoryWithProfile extends LoginHistoryEntry {
  profile: Profile | null;
}

const ACTION_LABELS: Record<string, string> = {
  worker_verified: "Vérification travailleur",
  worker_rejected: "Refus travailleur",
  account_suspended: "Compte suspendu",
  account_reactivated: "Compte réactivé",
  badge_issued: "Badge émis",
  badge_suspended: "Badge suspendu",
  badge_revoked: "Badge révoqué",
  certification_issued: "Certification émise",
  certification_revoked: "Certification révoquée",
};

export default async function AdminHistoryPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: logs }, { data: logins }] = await Promise.all([
    supabase
      .from("audit_logs")
      .select("*, actor:profiles(*)")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("login_history")
      .select("*, profile:profiles(*)")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const auditLogs = (logs ?? []) as unknown as AuditLogWithActor[];
  const loginEvents = (logins ?? []) as unknown as LoginHistoryWithProfile[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Historique</h1>
        <p className="mt-1 text-sm text-slate-500">
          Connexions et actions administratives importantes sur la plateforme.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Actions importantes</h2>
          {auditLogs.length === 0 ? (
            <EmptyState title="Aucune action enregistrée." />
          ) : (
            <Card>
              <div className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <div key={log.id} className="px-5 py-3 sm:px-6">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-slate-900">
                        {ACTION_LABELS[log.action] ?? log.action}
                      </p>
                      <p className="flex-none text-xs text-slate-400">{formatDate(log.created_at)}</p>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {log.actor ? `${log.actor.first_name} ${log.actor.last_name}` : "Système"} ·{" "}
                      {log.entity_type}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        <div>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Connexions récentes</h2>
          {loginEvents.length === 0 ? (
            <EmptyState title="Aucune connexion enregistrée." />
          ) : (
            <Card>
              <div className="divide-y divide-slate-100">
                {loginEvents.map((entry) => (
                  <div key={entry.id} className="flex items-center gap-3 px-5 py-3 sm:px-6">
                    <div className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                      {entry.profile ? getInitials(entry.profile.first_name, entry.profile.last_name) : "?"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-slate-900">
                        {entry.profile ? `${entry.profile.first_name} ${entry.profile.last_name}` : "Utilisateur"}
                      </p>
                      <p className="truncate text-xs text-slate-400">{formatDate(entry.created_at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
