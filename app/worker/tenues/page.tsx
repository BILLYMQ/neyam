import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { UniformOrderStatusBadge, PaymentStatusBadge } from "@/components/ui/status-badge";
import { UniformOrderForm } from "@/components/worker/uniform-order-form";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";
import type { UniformOrder, UniformProduct } from "@/types";

export const metadata: Metadata = { title: "Tenues" };

export default async function WorkerUniformsPage() {
  const profile = await requireRole("worker", "/worker/tenues");
  const supabase = await createClient();

  const { data: worker } = await supabase.from("workers").select("id").eq("profile_id", profile.id).single();
  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const [{ data: productsData }, { data: ordersData }] = await Promise.all([
    supabase.from("uniform_products").select("*").eq("is_active", true).order("name"),
    supabase.from("uniform_orders").select("*").eq("worker_id", worker.id).order("created_at", { ascending: false }),
  ]);

  const products = (productsData ?? []) as UniformProduct[];
  const orders = (ordersData ?? []) as UniformOrder[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Tenues NEYAM</h1>
        <p className="mt-1 text-sm text-slate-500">Commandez vos tenues professionnelles NEYAM.</p>
      </div>

      <Card>
        <CardContent>
          <h2 className="mb-4 text-sm font-semibold text-slate-900">Catalogue</h2>
          <UniformOrderForm products={products} />
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Mes commandes</h2>
        {orders.length === 0 ? (
          <EmptyState title="Aucune commande pour le moment." />
        ) : (
          <Card>
            <div className="divide-y divide-slate-100">
              {orders.map((order) => (
                <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{order.order_number}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{formatDate(order.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-slate-900">{formatXaf(order.total_amount)}</span>
                    <PaymentStatusBadge status={order.payment_status} />
                    <UniformOrderStatusBadge status={order.status} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}
