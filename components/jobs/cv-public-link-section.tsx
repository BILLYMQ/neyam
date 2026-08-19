"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  disableCvPublicLinkAction,
  enableCvPublicLinkAction,
  regenerateCvPublicLinkTokenAction,
} from "@/lib/actions/cv-public";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function CvPublicLinkSection({
  enabled,
  token,
  siteUrl,
}: {
  enabled: boolean;
  token: string | null;
  siteUrl: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const link = token ? `${siteUrl}/profil/cv/${token}` : null;

  function handleEnable() {
    setError(null);
    startTransition(async () => {
      const result = await enableCvPublicLinkAction();
      if (!result.success) setError(result.error);
      router.refresh();
    });
  }

  function handleDisable() {
    setError(null);
    startTransition(async () => {
      const result = await disableCvPublicLinkAction();
      if (!result.success) setError(result.error);
      router.refresh();
    });
  }

  function handleRegenerate() {
    setError(null);
    startTransition(async () => {
      const result = await regenerateCvPublicLinkTokenAction();
      if (!result.success) setError(result.error);
      router.refresh();
    });
  }

  function handleCopy() {
    if (!link) return;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Card className="print:hidden">
      <CardContent className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Partager mon CV par lien</h2>
        <p className="text-sm text-slate-500">
          Désactivé par défaut. Une fois activé, toute personne avec ce lien peut voir votre profil
          professionnel, vos compétences, expériences et formations — jamais vos documents privés ni
          vos coordonnées.
        </p>
        {error && <Alert variant="error">{error}</Alert>}

        {enabled && link ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <code className="flex-1 truncate rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                {link}
              </code>
              <Button size="sm" variant="outline" onClick={handleCopy}>
                {copied ? "Copié !" : "Copier"}
              </Button>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={handleRegenerate} disabled={isPending}>
                Régénérer le lien
              </Button>
              <Button size="sm" variant="ghost" onClick={handleDisable} disabled={isPending}>
                Désactiver
              </Button>
            </div>
          </div>
        ) : (
          <Button size="sm" onClick={handleEnable} disabled={isPending}>
            {isPending ? "..." : "Activer le partage"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
