import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PresenceForm } from "@/components/worker/presence-form";
import { LocationForm } from "@/components/worker/location-form";
import { AddAvailabilitySlotForm } from "@/components/worker/add-availability-slot-form";
import { AvailabilitySlotRow } from "@/components/worker/availability-slot-row";
import type { AvailabilitySlot, WorkerLocation, WorkerPresenceStatus } from "@/types";

export const metadata: Metadata = { title: "Disponibilités" };

export default async function WorkerAvailabilityPage() {
  const profile = await requireRole("worker", "/worker/disponibilites");
  const supabase = await createClient();

  const { data: worker } = await supabase
    .from("workers")
    .select("id")
    .eq("profile_id", profile.id)
    .single();

  if (!worker) {
    return <p className="text-sm text-slate-600">Profil travailleur introuvable.</p>;
  }

  const [{ data: presence }, { data: location }, { data: slots }] = await Promise.all([
    supabase.from("worker_presence").select("*").eq("worker_id", worker.id).maybeSingle(),
    supabase.from("worker_locations").select("*").eq("worker_id", worker.id).maybeSingle(),
    supabase
      .from("availability_slots")
      .select("*")
      .eq("worker_id", worker.id)
      .order("weekday")
      .order("start_time"),
  ]);

  const slotList = (slots ?? []) as AvailabilitySlot[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Disponibilités</h1>
        <p className="mt-1 text-sm text-slate-500">
          Indiquez votre statut actuel, votre zone d&apos;intervention et vos créneaux habituels
          pour recevoir des missions adaptées.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Statut actuel</h2>
            <p className="mt-1 text-xs text-slate-500">
              Ce statut est utilisé par NEYAM pour vous proposer des missions.
            </p>
            <div className="mt-4">
              <PresenceForm
                currentStatus={(presence?.status ?? "unavailable") as WorkerPresenceStatus}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Zone d&apos;intervention</h2>
            <p className="mt-1 text-xs text-slate-500">
              Fonctionne même sans coordonnées GPS — la ville et le quartier suffisent.
            </p>
            <div className="mt-4">
              <LocationForm location={(location ?? null) as WorkerLocation | null} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardContent>
              <h2 className="text-sm font-semibold text-slate-900">Créneaux hebdomadaires</h2>
              {slotList.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    title="Aucun créneau renseigné."
                    description="Ajoutez vos créneaux habituels pour aider NEYAM à mieux vous proposer des missions."
                  />
                </div>
              ) : (
                <div className="mt-4">
                  {slotList.map((slot) => (
                    <AvailabilitySlotRow key={slot.id} slot={slot} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardContent>
            <h2 className="text-sm font-semibold text-slate-900">Ajouter un créneau</h2>
            <div className="mt-4">
              <AddAvailabilitySlotForm />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
