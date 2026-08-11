import { Badge, type BadgeTone } from "@/components/ui/badge";
import {
  ACCOUNT_STATUS_LABELS,
  DOCUMENT_STATUS_LABELS,
  MISSION_STATUS_LABELS,
  REQUEST_URGENCY_LABELS,
  SERVICE_REQUEST_STATUS_LABELS,
  WORKER_PRESENCE_LABELS,
  WORKER_VERIFICATION_LABELS,
} from "@/lib/constants";
import type {
  AccountStatus,
  MissionStatus,
  RequestUrgency,
  ServiceRequestStatus,
  WorkerDocumentStatus,
  WorkerPresenceStatus,
  WorkerVerificationStatus,
} from "@/types";

const verificationTones: Record<WorkerVerificationStatus, BadgeTone> = {
  not_submitted: "slate",
  pending: "amber",
  verified: "green",
  rejected: "red",
};

const accountTones: Record<AccountStatus, BadgeTone> = {
  pending: "amber",
  active: "green",
  suspended: "red",
  rejected: "red",
};

const documentTones: Record<WorkerDocumentStatus, BadgeTone> = {
  pending: "amber",
  verified: "green",
  rejected: "red",
};

const requestStatusTones: Record<ServiceRequestStatus, BadgeTone> = {
  draft: "slate",
  submitted: "blue",
  reviewing: "amber",
  matched: "green",
  cancelled: "red",
  closed: "slate",
};

const missionStatusTones: Record<MissionStatus, BadgeTone> = {
  assigned: "amber",
  accepted: "blue",
  declined: "red",
  on_the_way: "blue",
  arrived: "blue",
  working: "blue",
  completed: "green",
  cancelled: "red",
  disputed: "red",
};

const urgencyTones: Record<RequestUrgency, BadgeTone> = {
  low: "slate",
  normal: "blue",
  high: "amber",
  urgent: "red",
};

const presenceTones: Record<WorkerPresenceStatus, BadgeTone> = {
  available_now: "green",
  available_today: "blue",
  scheduled_only: "amber",
  unavailable: "slate",
};

export function VerificationStatusBadge({ status }: { status: WorkerVerificationStatus }) {
  return <Badge tone={verificationTones[status]}>{WORKER_VERIFICATION_LABELS[status]}</Badge>;
}

export function AccountStatusBadge({ status }: { status: AccountStatus }) {
  return <Badge tone={accountTones[status]}>{ACCOUNT_STATUS_LABELS[status]}</Badge>;
}

export function DocumentStatusBadge({ status }: { status: WorkerDocumentStatus }) {
  return <Badge tone={documentTones[status]}>{DOCUMENT_STATUS_LABELS[status]}</Badge>;
}

export function RequestStatusBadge({ status }: { status: ServiceRequestStatus }) {
  return <Badge tone={requestStatusTones[status]}>{SERVICE_REQUEST_STATUS_LABELS[status]}</Badge>;
}

export function MissionStatusBadge({ status }: { status: MissionStatus }) {
  return <Badge tone={missionStatusTones[status]}>{MISSION_STATUS_LABELS[status]}</Badge>;
}

export function UrgencyBadge({ urgency }: { urgency: RequestUrgency }) {
  return <Badge tone={urgencyTones[urgency]}>{REQUEST_URGENCY_LABELS[urgency]}</Badge>;
}

export function PresenceBadge({ status }: { status: WorkerPresenceStatus }) {
  return <Badge tone={presenceTones[status]}>{WORKER_PRESENCE_LABELS[status]}</Badge>;
}
