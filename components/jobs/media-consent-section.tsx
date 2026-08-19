"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { recordMediaConsentAction, withdrawMediaConsentAction } from "@/lib/actions/staffing";
import { useAutoCloseOnSuccess } from "@/hooks/use-auto-close-on-success";
import { useToast } from "@/components/ui/toast";
import { Card, CardContent } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ActionResult, MediaConsent } from "@/types";

const initialState: ActionResult<string> | null = null;

function WithdrawConsentButton({ consentId }: { consentId: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await withdrawMediaConsentAction(consentId);
          router.refresh();
        })
      }
    >
      {isPending ? "..." : "Retirer"}
    </Button>
  );
}

export function MediaConsentSection({ consents }: { consents: MediaConsent[] }) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState(recordMediaConsentAction, initialState);
  const { showToast } = useToast();

  useAutoCloseOnSuccess(state, setOpen);

  useEffect(() => {
    if (state?.success) {
      showToast("Consentement enregistré.", "success");
    }
  }, [state, showToast]);

  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Consentement à l&apos;image</h2>
            <p className="mt-1 text-sm text-slate-500">
              Requis uniquement pour les missions de représentation ou promotionnelles. Jamais déduit
              automatiquement de vos autres accords NEYAM.
            </p>
          </div>
          {!open && (
            <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
              Donner un consentement
            </Button>
          )}
        </div>

        {consents.length > 0 && (
          <div className="space-y-2">
            {consents.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
                <div>
                  <p className="text-sm text-slate-800">{c.usage_scope}</p>
                  <p className="text-xs text-slate-500">
                    {c.platforms.join(", ") || "Plateformes non précisées"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={c.status === "active" ? "green" : "slate"}>{c.status}</Badge>
                  {c.status === "active" && <WithdrawConsentButton consentId={c.id} />}
                </div>
              </div>
            ))}
          </div>
        )}

        {open && (
          <form action={formAction} className="space-y-3 border-t border-slate-100 pt-4">
            {state && !state.success && <Alert variant="error">{state.error}</Alert>}
            <Field label="Usage prévu" htmlFor="usageScope" required>
              <Input id="usageScope" name="usageScope" placeholder="Ex : photos promotionnelles NEYAM" required />
            </Field>
            <Field label="Plateformes" htmlFor="platforms" hint="Séparées par une virgule">
              <Input id="platforms" name="platforms" placeholder="Instagram, Site web" />
            </Field>
            <Field label="Valable jusqu'au" htmlFor="validUntil" hint="Optionnel">
              <Input id="validUntil" name="validUntil" type="date" />
            </Field>
            <div className="flex gap-2">
              <SubmitButton size="sm" pendingLabel="Enregistrement...">
                Confirmer mon consentement
              </SubmitButton>
              <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Annuler
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
