"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createUniformOrderAction } from "@/lib/actions/uniforms";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { formatXaf } from "@/lib/finance/commission";
import type { UniformProduct } from "@/types";

interface Line {
  quantity: number;
  size: string;
}

export function UniformOrderForm({ products }: { products: UniformProduct[] }) {
  const [lines, setLines] = useState<Record<string, Line>>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function updateLine(productId: string, patch: Partial<Line>) {
    setLines((prev) => ({
      ...prev,
      [productId]: { quantity: prev[productId]?.quantity ?? 0, size: prev[productId]?.size ?? "", ...patch },
    }));
  }

  function handleSubmit() {
    setError(null);
    const items = Object.entries(lines)
      .filter(([, line]) => line.quantity > 0)
      .map(([productId, line]) => ({ productId, quantity: line.quantity, size: line.size || undefined }));

    if (items.length === 0) {
      setError("Sélectionnez au moins un article.");
      return;
    }

    startTransition(async () => {
      const result = await createUniformOrderAction(items);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setSuccess(true);
      setLines({});
      router.refresh();
    });
  }

  if (products.length === 0) {
    return <p className="text-sm text-slate-500">Aucune tenue disponible à la commande pour le moment.</p>;
  }

  return (
    <div className="space-y-4">
      {success && <Alert variant="success">Commande envoyée avec succès.</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      <div className="space-y-3">
        {products.map((product) => {
          const line = lines[product.id] ?? { quantity: 0, size: "" };
          const orderable = product.price !== null;
          return (
            <div
              key={product.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3"
            >
              <div>
                <p className="text-sm font-medium text-slate-900">{product.name}</p>
                <p className="text-xs text-slate-500">
                  {orderable ? formatXaf(product.price!) : "Prix non encore configuré"}
                </p>
              </div>
              {orderable && (
                <div className="flex items-center gap-2">
                  {product.sizes.length > 0 && (
                    <Select
                      value={line.size}
                      onChange={(e) => updateLine(product.id, { size: e.target.value })}
                      className="w-32"
                    >
                      <option value="">Taille</option>
                      {product.sizes.map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </Select>
                  )}
                  <Select
                    value={String(line.quantity)}
                    onChange={(e) => updateLine(product.id, { quantity: Number(e.target.value) })}
                    className="w-20"
                  >
                    {Array.from({ length: 6 }, (_, i) => i).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Button onClick={handleSubmit} disabled={isPending} size="sm">
        {isPending ? "Envoi..." : "Commander"}
      </Button>
    </div>
  );
}
