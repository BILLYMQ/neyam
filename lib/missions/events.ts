const EVENT_LABELS: Record<string, string> = {
  worker_assigned: "Professionnel recherché et proposé",
  worker_accepted: "Professionnel affecté",
  worker_declined: "Professionnel indisponible — nouvelle recherche en cours",
  status_on_the_way: "Le professionnel est en route",
  status_arrived: "Le professionnel est arrivé",
  status_working: "Mission commencée",
  status_completed: "Mission terminée",
  mission_cancelled: "Mission annulée",
  quote_sent: "Devis envoyé au client",
  quote_accepted: "Devis accepté",
  quote_rejected: "Devis refusé",
  payment_recorded: "Paiement enregistré",
  payment_confirmed: "Paiement confirmé",
  review_submitted: "Évaluation soumise",
  dispute_opened: "Litige ouvert",
  dispute_resolved: "Litige résolu",
  payout_processed: "Versement effectué au professionnel",
  earning_held: "Revenu bloqué (litige en cours)",
  earning_released: "Revenu débloqué",
};

export function eventLabel(eventType: string): string {
  return EVENT_LABELS[eventType] ?? eventType;
}
