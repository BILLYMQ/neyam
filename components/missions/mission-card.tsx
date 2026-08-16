import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { MissionStatusBadge, UrgencyBadge } from "@/components/ui/status-badge";
import { formatXaf } from "@/lib/finance/commission";
import { formatDate } from "@/lib/utils";
import type { MissionStatus, RequestUrgency } from "@/types";

export interface MissionCardProps {
  href: string;
  title: string;
  city: string | null;
  district?: string | null;
  date: string;
  price?: number | null;
  status: MissionStatus;
  urgency?: RequestUrgency;
  otherPartyName?: string | null;
  otherPartyLabel?: string;
  distanceKm?: number | null;
}

export function MissionCard({
  href,
  title,
  city,
  district,
  date,
  price,
  status,
  urgency,
  otherPartyName,
  otherPartyLabel,
  distanceKm,
}: MissionCardProps) {
  return (
    <Link href={href} className="block">
      <Card className="transition-shadow hover:shadow-md">
        <CardContent>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-neyam-text">{title}</p>
              <p className="mt-1 text-xs text-neyam-muted">
                {[city, district].filter(Boolean).join(", ") || "Ville non renseignée"}
                {distanceKm != null ? ` · ${Math.round(distanceKm)} km` : ""}
              </p>
              <p className="mt-0.5 text-xs text-neyam-muted">{formatDate(date)}</p>
              {otherPartyName && (
                <p className="mt-1.5 text-xs text-neyam-text">
                  {otherPartyLabel ?? "Avec"} <span className="font-medium">{otherPartyName}</span>
                </p>
              )}
            </div>
            <div className="flex flex-none flex-col items-end gap-2">
              <MissionStatusBadge status={status} />
              {urgency && <UrgencyBadge urgency={urgency} />}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-neyam-border pt-3">
            <p className="text-sm font-semibold text-neyam-text">
              {price != null ? formatXaf(price) : "Prix à convenir"}
            </p>
            <span className="text-xs font-medium text-brand-600">Voir la mission →</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
