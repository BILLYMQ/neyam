"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { recordUniformPaymentAction } from "@/lib/actions/uniforms";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { PAYMENT_METHODS } from "@/lib/validations/finance";
import type { PaymentMethod } from "@/types";

export function RecordUniformPaymentButton({ orderId }: { orderId: string }) {
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleSubmit() {
    setError(null);
    startTransition(async () => {
      const result = await recordUniformPaymentAction(orderId, method);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setOpen(false);
      router.refresh();
    });
  }

  if (!open) {
    return (
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Enregistrer le paiement
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {error && <span className="text-xs text-red-600">{error}</span>}
      <Select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className="w-40">
        {PAYMENT_METHODS.map((m) => (
          <option key={m} value={m}>
            {PAYMENT_METHOD_LABELS[m]}
          </option>
        ))}
      </Select>
      <Button size="sm" onClick={handleSubmit} disabled={isPending}>
        {isPending ? "..." : "Confirmer"}
      </Button>
    </div>
  );
}
