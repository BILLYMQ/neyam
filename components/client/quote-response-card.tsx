"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { respondToQuoteAction } from "@/lib/actions/quotes";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";
import type { Quote } from "@/types";

export function QuoteResponseCard({ quote }: { quote: Quote }) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function respond(accept: boolean) {
    setError(null);
    startTransition(async () => {
      const result = await respondToQuoteAction(quote.id, accept);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div>
      <p className="text-2xl font-semibold text-slate-900">{formatXaf(quote.amount)}</p>
      {quote.description && <p className="mt-2 text-sm text-slate-700">{quote.description}</p>}
      {quote.valid_until && (
        <p className="mt-2 text-xs text-slate-500">Valable jusqu&apos;au {formatDate(quote.valid_until)}</p>
      )}
      {error && (
        <Alert variant="error" className="mt-3">
          {error}
        </Alert>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <Button variant="primary" size="sm" onClick={() => respond(true)} disabled={isPending}>
          {isPending ? "..." : "Accepter le devis"}
        </Button>
        <Button variant="outline" size="sm" onClick={() => respond(false)} disabled={isPending}>
          {isPending ? "..." : "Refuser"}
        </Button>
        <Link
          href={`/client/devis/${quote.id}`}
          className="inline-flex items-center text-sm font-medium text-brand-600 hover:underline"
        >
          Voir le document
        </Link>
      </div>
    </div>
  );
}
