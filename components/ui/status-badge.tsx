import { Badge, type BadgeTone } from "@/components/ui/badge";
import {
  ACCOUNT_STATUS_LABELS,
  BADGE_STATUS_LABELS,
  CANDIDATE_DOCUMENT_REPORT_STATUS_LABELS,
  CANDIDATE_DOCUMENT_TYPE_LABELS,
  CERTIFICATION_STATUS_LABELS,
  COMPANY_INVITATION_STATUS_LABELS,
  COMPANY_VERIFICATION_STATUS_LABELS,
  DISPUTE_PRIORITY_LABELS,
  DISPUTE_STATUS_LABELS,
  DOCUMENT_STATUS_LABELS,
  EARNING_STATUS_LABELS,
  ENROLLMENT_STATUS_LABELS,
  INVOICE_STATUS_LABELS,
  JOB_APPLICATION_STATUS_LABELS,
  JOB_INTERVIEW_STATUS_LABELS,
  JOB_INVITATION_STATUS_LABELS,
  JOB_OFFER_STATUS_LABELS,
  JOB_POST_STATUS_LABELS,
  JOB_REPORT_STATUS_LABELS,
  MISSION_PAYMENT_STATUS_LABELS,
  MISSION_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  PAYOUT_STATUS_LABELS,
  PHYSICAL_CARD_STATUS_LABELS,
  PRACTICAL_STATUS_LABELS,
  QUOTE_STATUS_LABELS,
  REQUEST_URGENCY_LABELS,
  SERVICE_REQUEST_STATUS_LABELS,
  STAFFING_CANDIDATE_STATUS_LABELS,
  STAFFING_REQUEST_STATUS_LABELS,
  TRAINING_PROGRESS_STATUS_LABELS,
  UNIFORM_ORDER_STATUS_LABELS,
  WORKER_PRESENCE_LABELS,
  WORKER_VERIFICATION_LABELS,
} from "@/lib/constants";
import type {
  AccountStatus,
  BadgeStatus,
  CandidateDocumentReportStatus,
  CandidateDocumentType,
  CertificationStatus,
  CompanyInvitationStatus,
  CompanyVerificationStatus,
  DisputePriority,
  DisputeStatus,
  EarningStatus,
  EnrollmentStatus,
  InvoiceStatus,
  JobApplicationStatus,
  JobInterviewStatus,
  JobInvitationStatus,
  JobOfferStatus,
  JobPostStatus,
  JobReportStatus,
  MissionPaymentStatus,
  MissionStatus,
  PaymentStatus,
  PayoutStatus,
  PhysicalCardStatus,
  PracticalStatus,
  QuoteStatus,
  RequestUrgency,
  ServiceRequestStatus,
  StaffingCandidateStatus,
  StaffingRequestStatus,
  TrainingProgressStatus,
  UniformOrderStatus,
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

// ---------------------------------------------------------------------------
// Phase 3 — tarification, paiements, revenus, avis, litiges
// ---------------------------------------------------------------------------

const paymentStatusTones: Record<PaymentStatus, BadgeTone> = {
  pending: "amber",
  processing: "blue",
  paid: "green",
  failed: "red",
  refunded: "slate",
  cancelled: "red",
};

const missionPaymentStatusTones: Record<MissionPaymentStatus, BadgeTone> = {
  unpaid: "amber",
  partial: "blue",
  paid: "green",
  refunded: "slate",
};

const quoteStatusTones: Record<QuoteStatus, BadgeTone> = {
  draft: "slate",
  sent: "blue",
  accepted: "green",
  rejected: "red",
  expired: "slate",
  cancelled: "red",
};

const earningStatusTones: Record<EarningStatus, BadgeTone> = {
  pending: "amber",
  available: "blue",
  paid: "green",
  held: "red",
  cancelled: "slate",
};

const payoutStatusTones: Record<PayoutStatus, BadgeTone> = {
  pending: "amber",
  processing: "blue",
  paid: "green",
  failed: "red",
  cancelled: "slate",
};

const invoiceStatusTones: Record<InvoiceStatus, BadgeTone> = {
  draft: "slate",
  issued: "blue",
  paid: "green",
  cancelled: "red",
};

const disputeStatusTones: Record<DisputeStatus, BadgeTone> = {
  open: "amber",
  reviewing: "blue",
  resolved: "green",
  rejected: "slate",
  cancelled: "slate",
};

const disputePriorityTones: Record<DisputePriority, BadgeTone> = {
  low: "slate",
  normal: "blue",
  high: "amber",
  urgent: "red",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <Badge tone={paymentStatusTones[status]}>{PAYMENT_STATUS_LABELS[status]}</Badge>;
}

export function MissionPaymentStatusBadge({ status }: { status: MissionPaymentStatus }) {
  return (
    <Badge tone={missionPaymentStatusTones[status]}>{MISSION_PAYMENT_STATUS_LABELS[status]}</Badge>
  );
}

export function QuoteStatusBadge({ status }: { status: QuoteStatus }) {
  return <Badge tone={quoteStatusTones[status]}>{QUOTE_STATUS_LABELS[status]}</Badge>;
}

export function EarningStatusBadge({ status }: { status: EarningStatus }) {
  return <Badge tone={earningStatusTones[status]}>{EARNING_STATUS_LABELS[status]}</Badge>;
}

export function PayoutStatusBadge({ status }: { status: PayoutStatus }) {
  return <Badge tone={payoutStatusTones[status]}>{PAYOUT_STATUS_LABELS[status]}</Badge>;
}

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  return <Badge tone={invoiceStatusTones[status]}>{INVOICE_STATUS_LABELS[status]}</Badge>;
}

export function DisputeStatusBadge({ status }: { status: DisputeStatus }) {
  return <Badge tone={disputeStatusTones[status]}>{DISPUTE_STATUS_LABELS[status]}</Badge>;
}

export function DisputePriorityBadge({ priority }: { priority: DisputePriority }) {
  return <Badge tone={disputePriorityTones[priority]}>{DISPUTE_PRIORITY_LABELS[priority]}</Badge>;
}

// ---------------------------------------------------------------------------
// Phase 4 — académie, examens, certifications, badges, tenues
// ---------------------------------------------------------------------------

const enrollmentStatusTones: Record<EnrollmentStatus, BadgeTone> = {
  enrolled: "slate",
  in_progress: "blue",
  completed: "green",
  failed: "red",
  cancelled: "slate",
};

const trainingProgressStatusTones: Record<TrainingProgressStatus, BadgeTone> = {
  not_started: "slate",
  in_progress: "blue",
  completed: "green",
};

const practicalStatusTones: Record<PracticalStatus, BadgeTone> = {
  pending: "amber",
  passed: "green",
  failed: "red",
};

const certificationStatusTones: Record<CertificationStatus, BadgeTone> = {
  active: "green",
  expired: "slate",
  revoked: "red",
};

const badgeStatusTones: Record<BadgeStatus, BadgeTone> = {
  pending: "amber",
  active: "green",
  suspended: "red",
  expired: "slate",
  revoked: "red",
  lost: "slate",
};

const physicalCardStatusTones: Record<PhysicalCardStatus, BadgeTone> = {
  digital_only: "slate",
  physical_requested: "amber",
  printing: "blue",
  ready: "green",
  delivered: "green",
};

const uniformOrderStatusTones: Record<UniformOrderStatus, BadgeTone> = {
  pending: "amber",
  confirmed: "blue",
  preparing: "blue",
  ready: "green",
  delivered: "green",
  cancelled: "red",
};

export function EnrollmentStatusBadge({ status }: { status: EnrollmentStatus }) {
  return <Badge tone={enrollmentStatusTones[status]}>{ENROLLMENT_STATUS_LABELS[status]}</Badge>;
}

export function TrainingProgressStatusBadge({ status }: { status: TrainingProgressStatus }) {
  return (
    <Badge tone={trainingProgressStatusTones[status]}>{TRAINING_PROGRESS_STATUS_LABELS[status]}</Badge>
  );
}

export function PracticalStatusBadge({ status }: { status: PracticalStatus }) {
  return <Badge tone={practicalStatusTones[status]}>{PRACTICAL_STATUS_LABELS[status]}</Badge>;
}

export function CertificationStatusBadge({ status }: { status: CertificationStatus }) {
  return <Badge tone={certificationStatusTones[status]}>{CERTIFICATION_STATUS_LABELS[status]}</Badge>;
}

export function BadgeStatusBadge({ status }: { status: BadgeStatus }) {
  return <Badge tone={badgeStatusTones[status]}>{BADGE_STATUS_LABELS[status]}</Badge>;
}

export function PhysicalCardStatusBadge({ status }: { status: PhysicalCardStatus }) {
  return <Badge tone={physicalCardStatusTones[status]}>{PHYSICAL_CARD_STATUS_LABELS[status]}</Badge>;
}

export function UniformOrderStatusBadge({ status }: { status: UniformOrderStatus }) {
  return <Badge tone={uniformOrderStatusTones[status]}>{UNIFORM_ORDER_STATUS_LABELS[status]}</Badge>;
}

// ---------------------------------------------------------------------------
// Phase 6.5 — NEYAM Emploi
// ---------------------------------------------------------------------------

const jobPostStatusTones: Record<JobPostStatus, BadgeTone> = {
  draft: "slate",
  pending_review: "amber",
  published: "green",
  paused: "amber",
  closed: "slate",
  filled: "blue",
  rejected: "red",
  archived: "slate",
};

const companyVerificationStatusTones: Record<CompanyVerificationStatus, BadgeTone> = {
  pending: "amber",
  verified: "green",
  rejected: "red",
  suspended: "red",
};

const jobApplicationStatusTones: Record<JobApplicationStatus, BadgeTone> = {
  draft: "slate",
  submitted: "blue",
  under_review: "amber",
  shortlisted: "blue",
  interview: "blue",
  finalist: "blue",
  offered: "green",
  hired: "green",
  rejected: "red",
  withdrawn: "slate",
};

const jobInvitationStatusTones: Record<JobInvitationStatus, BadgeTone> = {
  pending: "amber",
  accepted: "green",
  declined: "red",
  expired: "slate",
};

const jobInterviewStatusTones: Record<JobInterviewStatus, BadgeTone> = {
  proposed: "amber",
  confirmed: "blue",
  completed: "green",
  cancelled: "red",
  no_show: "red",
  rescheduled: "amber",
};

const jobOfferStatusTones: Record<JobOfferStatus, BadgeTone> = {
  draft: "slate",
  sent: "blue",
  accepted: "green",
  declined: "red",
  expired: "slate",
  withdrawn: "slate",
};

const staffingRequestStatusTones: Record<StaffingRequestStatus, BadgeTone> = {
  draft: "slate",
  submitted: "blue",
  reviewing: "amber",
  sourcing: "amber",
  shortlist_ready: "blue",
  approved: "blue",
  staffed: "green",
  completed: "green",
  cancelled: "red",
};

const staffingCandidateStatusTones: Record<StaffingCandidateStatus, BadgeTone> = {
  proposed: "amber",
  accepted: "green",
  declined: "red",
  replaced: "slate",
};

const jobReportStatusTones: Record<JobReportStatus, BadgeTone> = {
  open: "amber",
  reviewing: "blue",
  resolved: "green",
  dismissed: "slate",
};

const candidateDocumentTypeTones: Record<CandidateDocumentType, BadgeTone> = {
  cv: "blue",
  cover_letter: "blue",
  diploma: "slate",
  certificate: "slate",
  reference: "slate",
  other: "slate",
};

export function JobPostStatusBadge({ status }: { status: JobPostStatus }) {
  return <Badge tone={jobPostStatusTones[status]}>{JOB_POST_STATUS_LABELS[status]}</Badge>;
}

export function CompanyVerificationStatusBadge({ status }: { status: CompanyVerificationStatus }) {
  return (
    <Badge tone={companyVerificationStatusTones[status]}>
      {COMPANY_VERIFICATION_STATUS_LABELS[status]}
    </Badge>
  );
}

export function JobApplicationStatusBadge({ status }: { status: JobApplicationStatus }) {
  return (
    <Badge tone={jobApplicationStatusTones[status]}>{JOB_APPLICATION_STATUS_LABELS[status]}</Badge>
  );
}

export function JobInvitationStatusBadge({ status }: { status: JobInvitationStatus }) {
  return <Badge tone={jobInvitationStatusTones[status]}>{JOB_INVITATION_STATUS_LABELS[status]}</Badge>;
}

export function JobInterviewStatusBadge({ status }: { status: JobInterviewStatus }) {
  return <Badge tone={jobInterviewStatusTones[status]}>{JOB_INTERVIEW_STATUS_LABELS[status]}</Badge>;
}

export function JobOfferStatusBadge({ status }: { status: JobOfferStatus }) {
  return <Badge tone={jobOfferStatusTones[status]}>{JOB_OFFER_STATUS_LABELS[status]}</Badge>;
}

export function StaffingRequestStatusBadge({ status }: { status: StaffingRequestStatus }) {
  return (
    <Badge tone={staffingRequestStatusTones[status]}>{STAFFING_REQUEST_STATUS_LABELS[status]}</Badge>
  );
}

export function StaffingCandidateStatusBadge({ status }: { status: StaffingCandidateStatus }) {
  return (
    <Badge tone={staffingCandidateStatusTones[status]}>
      {STAFFING_CANDIDATE_STATUS_LABELS[status]}
    </Badge>
  );
}

export function JobReportStatusBadge({ status }: { status: JobReportStatus }) {
  return <Badge tone={jobReportStatusTones[status]}>{JOB_REPORT_STATUS_LABELS[status]}</Badge>;
}

export function CandidateDocumentTypeBadge({ type }: { type: CandidateDocumentType }) {
  return (
    <Badge tone={candidateDocumentTypeTones[type]}>{CANDIDATE_DOCUMENT_TYPE_LABELS[type]}</Badge>
  );
}

// ---------------------------------------------------------------------------
// Phase 6.6
// ---------------------------------------------------------------------------

const candidateDocumentReportStatusTones: Record<CandidateDocumentReportStatus, BadgeTone> = {
  open: "amber",
  reviewing: "blue",
  resolved: "green",
  dismissed: "slate",
};

const companyInvitationStatusTones: Record<CompanyInvitationStatus, BadgeTone> = {
  pending: "amber",
  accepted: "green",
  declined: "red",
  expired: "slate",
  revoked: "slate",
};

export function CandidateDocumentReportStatusBadge({ status }: { status: CandidateDocumentReportStatus }) {
  return (
    <Badge tone={candidateDocumentReportStatusTones[status]}>
      {CANDIDATE_DOCUMENT_REPORT_STATUS_LABELS[status]}
    </Badge>
  );
}

export function CompanyInvitationStatusBadge({ status }: { status: CompanyInvitationStatus }) {
  return (
    <Badge tone={companyInvitationStatusTones[status]}>{COMPANY_INVITATION_STATUS_LABELS[status]}</Badge>
  );
}
