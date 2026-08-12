import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { PlatformSettingsForm, type PlatformGeneralSettings } from "@/components/settings/platform-settings-form";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { formatXaf } from "@/lib/finance/commission";
import type { CommissionRule } from "@/types";

export const metadata: Metadata = { title: "Paramètres" };

export default async function AdminSettingsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: settingsRows }, { data: commissionRules }] = await Promise.all([
    supabase
      .from("platform_settings")
      .select("*")
      .in("key", ["site_name", "site_tagline", "support_email", "maintenance_mode"]),
    supabase.from("commission_rules").select("*").eq("is_active", true).order("category_id", { ascending: true, nullsFirst: true }),
  ]);

  const settingsMap = new Map((settingsRows ?? []).map((row) => [row.key, row.value]));
  const initial: PlatformGeneralSettings = {
    siteName: (settingsMap.get("site_name") as string) ?? APP_NAME,
    siteTagline: (settingsMap.get("site_tagline") as string) ?? APP_TAGLINE,
    supportEmail: (settingsMap.get("support_email") as string) ?? "",
    maintenanceMode: Boolean(settingsMap.get("maintenance_mode") ?? false),
  };

  const rules = (commissionRules ?? []) as CommissionRule[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Paramètres</h1>
        <p className="mt-1 text-sm text-slate-500">Configuration générale, branding et commissions.</p>
      </div>

      <Card>
        <CardContent>
          <h2 className="mb-4 text-sm font-semibold text-slate-900">Configuration générale</h2>
          <PlatformSettingsForm initial={initial} />
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Commissions actives</h2>
            <span className="text-xs text-slate-400">Lecture seule</span>
          </div>
          {rules.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune règle de commission active.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {rules.map((rule) => (
                <li key={rule.id} className="flex items-center justify-between">
                  <span className="text-slate-700">{rule.name}</span>
                  <span className="font-medium text-slate-900">
                    {rule.commission_type === "percentage"
                      ? `${((rule.percentage_bps ?? 0) / 100).toFixed(2)} %`
                      : formatXaf(rule.fixed_amount ?? 0)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <h2 className="mb-2 text-sm font-semibold text-slate-900">Catégories de services</h2>
          <p className="mb-3 text-sm text-slate-500">
            La gestion des catégories se fait sur une page dédiée.
          </p>
          <Link href="/admin/categories" className="text-sm font-medium text-brand-600 hover:underline">
            Gérer les catégories →
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
