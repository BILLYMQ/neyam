"use client";

import { useState, useTransition } from "react";
import { updatePlatformSettingAction } from "@/lib/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert } from "@/components/ui/alert";

export interface PlatformGeneralSettings {
  siteName: string;
  siteTagline: string;
  supportEmail: string;
  maintenanceMode: boolean;
}

export function PlatformSettingsForm({ initial }: { initial: PlatformGeneralSettings }) {
  const [siteName, setSiteName] = useState(initial.siteName);
  const [siteTagline, setSiteTagline] = useState(initial.siteTagline);
  const [supportEmail, setSupportEmail] = useState(initial.supportEmail);
  const [maintenanceMode, setMaintenanceMode] = useState(initial.maintenanceMode);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaved(false);
    setError(null);
    startTransition(async () => {
      const results = await Promise.all([
        updatePlatformSettingAction("site_name", siteName),
        updatePlatformSettingAction("site_tagline", siteTagline),
        updatePlatformSettingAction("support_email", supportEmail),
        updatePlatformSettingAction("maintenance_mode", maintenanceMode),
      ]);
      const failed = results.find((r) => !r.success);
      if (failed && !failed.success) {
        setError(failed.error);
        return;
      }
      setSaved(true);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-600">Nom affiché de la plateforme</label>
        <Input value={siteName} onChange={(e) => setSiteName(e.target.value)} />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-600">Slogan</label>
        <Input value={siteTagline} onChange={(e) => setSiteTagline(e.target.value)} />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-600">E-mail de support</label>
        <Input type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} />
      </div>
      <label className="flex items-center gap-2.5 text-sm text-slate-700">
        <Checkbox checked={maintenanceMode} onChange={(e) => setMaintenanceMode(e.target.checked)} />
        Mode maintenance (affiche un message d&apos;indisponibilité aux utilisateurs)
      </label>

      {saved && <Alert variant="success">Paramètres enregistrés.</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </form>
  );
}
