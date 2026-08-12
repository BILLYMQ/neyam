import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CategoryForm } from "@/components/admin/category-form";
import { CategoryToggle } from "@/components/admin/category-toggle";
import type { ServiceCategory } from "@/types";

export const metadata: Metadata = { title: "Catégories" };

export default async function AdminCategoriesPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase.from("service_categories").select("*").order("name");
  const categories = (data ?? []) as ServiceCategory[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Catégories</h1>
        <p className="mt-1 text-sm text-slate-500">
          Gérez les catégories professionnelles disponibles sur NEYAM.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <div className="divide-y divide-slate-100">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">{category.name}</p>
                      <Badge tone={category.is_active ? "green" : "slate"}>
                        {category.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    {category.description && (
                      <p className="mt-1 text-xs text-slate-500">{category.description}</p>
                    )}
                  </div>
                  <CategoryToggle categoryId={category.id} isActive={category.is_active} />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card className="h-fit">
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Nouvelle catégorie</h2>
            <div className="mt-4">
              <CategoryForm />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
