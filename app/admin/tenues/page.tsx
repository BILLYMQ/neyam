import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PaymentStatusBadge } from "@/components/ui/status-badge";
import { UniformProductForm } from "@/components/admin/uniform-product-form";
import { UniformOrderStatusSelect } from "@/components/admin/uniform-order-status-select";
import { RecordUniformPaymentButton } from "@/components/admin/record-uniform-payment-button";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";
import type { Profile, UniformOrder, UniformProduct, Worker } from "@/types";

export const metadata: Metadata = { title: "Tenues" };

interface OrderWithWorker extends UniformOrder {
  worker: Worker & { profile: Profile };
}

export default async function AdminUniformsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: productsData }, { data: ordersData }] = await Promise.all([
    supabase.from("uniform_products").select("*").order("name"),
    supabase
      .from("uniform_orders")
      .select("*, worker:workers(*, profile:profiles!workers_profile_id_fkey(*))")
      .order("created_at", { ascending: false }),
  ]);

  const products = (productsData ?? []) as UniformProduct[];
  const orders = (ordersData ?? []) as unknown as OrderWithWorker[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Tenues NEYAM</h1>
        <p className="mt-1 text-sm text-slate-500">Gérez le catalogue et les commandes de tenues professionnelles.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {products.length === 0 ? (
            <EmptyState title="Aucun produit créé pour le moment." />
          ) : (
            <Card>
              <div className="divide-y divide-slate-100">
                {products.map((product) => (
                  <div key={product.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{product.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {product.price !== null ? formatXaf(product.price) : "Prix non configuré"}
                        {product.sizes.length > 0 && ` · ${product.sizes.join(", ")}`}
                      </p>
                    </div>
                    <Badge tone={product.is_active ? "green" : "slate"}>
                      {product.is_active ? "Actif" : "Inactif"}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        <Card className="h-fit">
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Nouveau produit</h2>
            <div className="mt-4">
              <UniformProductForm />
            </div>
          </CardContent>
        </Card>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Commandes</h2>
        {orders.length === 0 ? (
          <EmptyState title="Aucune commande pour le moment." />
        ) : (
          <Card>
            <div className="divide-y divide-slate-100">
              {orders.map((order) => (
                <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {order.worker.profile.first_name} {order.worker.profile.last_name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {order.order_number} · {formatDate(order.created_at)} · {formatXaf(order.total_amount)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <PaymentStatusBadge status={order.payment_status} />
                    {order.payment_status !== "paid" && <RecordUniformPaymentButton orderId={order.id} />}
                    <UniformOrderStatusSelect orderId={order.id} status={order.status} />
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
