import { Badge, type BadgeTone } from "@/components/ui/badge";
import {
  ACCOUNT_STATUS_LABELS,
  DOCUMENT_STATUS_LABELS,
  WORKER_VERIFICATION_LABELS,
} from "@/lib/constants";
import type { AccountStatus, WorkerDocumentStatus, WorkerVerificationStatus } from "@/types";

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

export function VerificationStatusBadge({ status }: { status: WorkerVerificationStatus }) {
  return <Badge tone={verificationTones[status]}>{WORKER_VERIFICATION_LABELS[status]}</Badge>;
}

export function AccountStatusBadge({ status }: { status: AccountStatus }) {
  return <Badge tone={accountTones[status]}>{ACCOUNT_STATUS_LABELS[status]}</Badge>;
}

export function DocumentStatusBadge({ status }: { status: WorkerDocumentStatus }) {
  return <Badge tone={documentTones[status]}>{DOCUMENT_STATUS_LABELS[status]}</Badge>;
}
