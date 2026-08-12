"use client";

import { useState, useTransition } from "react";
import { updateUserSettingsAction } from "@/lib/actions/settings";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert } from "@/components/ui/alert";
import type { UserSettingsRow } from "@/types";

export function UserSettingsForm({ initialSettings }: { initialSettings: UserSettingsRow | null }) {
  const [language, setLanguage] = useState(initialSettings?.language ?? "fr");
  const [notifyEmail, setNotifyEmail] = useState(initialSettings?.notify_email ?? true);
  const [notifyPush, setNotifyPush] = useState(initialSettings?.notify_push ?? true);
  const [privacyShowPhone, setPrivacyShowPhone] = useState(initialSettings?.privacy_show_phone ?? false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaved(false);
    setError(null);
    startTransition(async () => {
      const result = await updateUserSettingsAction({ language, notifyEmail, notifyPush, privacyShowPhone });
      if (!result.success) {
        setError(result.error);
        return;
      }
      setSaved(true);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-sm font-semibold text-slate-900">Langue</h2>
        <div className="mt-3 max-w-xs">
          <Select value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="fr">Français</option>
            <option value="en">English</option>
          </Select>
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
        <div className="mt-3 space-y-2">
          <label className="flex items-center gap-2.5 text-sm text-slate-700">
            <Checkbox checked={notifyEmail} onChange={(e) => setNotifyEmail(e.target.checked)} />
            Recevoir les notifications par e-mail
          </label>
          <label className="flex items-center gap-2.5 text-sm text-slate-700">
            <Checkbox checked={notifyPush} onChange={(e) => setNotifyPush(e.target.checked)} />
            Recevoir les notifications dans l&apos;application
          </label>
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-slate-900">Confidentialité</h2>
        <div className="mt-3 space-y-2">
          <label className="flex items-center gap-2.5 text-sm text-slate-700">
            <Checkbox checked={privacyShowPhone} onChange={(e) => setPrivacyShowPhone(e.target.checked)} />
            Afficher mon numéro de téléphone sur mon profil public
          </label>
        </div>
      </div>

      {saved && <Alert variant="success">Préférences enregistrées.</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </form>
  );
}
