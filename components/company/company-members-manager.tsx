"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  inviteCompanyMemberAction,
  removeCompanyMemberAction,
  revokeCompanyMemberInvitationAction,
  updateCompanyMemberRoleAction,
} from "@/lib/actions/companies";
import { useOnActionSuccess } from "@/hooks/use-on-action-success";
import { useToast } from "@/components/ui/toast";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { CompanyInvitationStatusBadge } from "@/components/ui/status-badge";
import { COMPANY_MEMBER_ROLE_LABELS } from "@/lib/constants";
import type { ActionResult, CompanyInvitationStatus, CompanyMemberRole, Profile } from "@/types";

const ROLES: CompanyMemberRole[] = ["owner", "recruiter", "manager", "viewer"];
const initialState: ActionResult<string> | null = null;

interface MemberRow {
  profile_id: string;
  role: CompanyMemberRole;
  profile: Pick<Profile, "first_name" | "last_name" | "email">;
}

interface InvitationRow {
  id: string;
  email: string;
  role: CompanyMemberRole;
  status: CompanyInvitationStatus;
}

function MemberRoleSelect({
  companyId,
  profileId,
  role,
}: {
  companyId: string;
  profileId: string;
  role: CompanyMemberRole;
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <Select
      value={role}
      disabled={isPending}
      onChange={(e) => {
        startTransition(async () => {
          await updateCompanyMemberRoleAction(companyId, profileId, e.target.value as CompanyMemberRole);
          router.refresh();
        });
      }}
      className="w-auto"
    >
      {ROLES.map((r) => (
        <option key={r} value={r}>
          {COMPANY_MEMBER_ROLE_LABELS[r]}
        </option>
      ))}
    </Select>
  );
}

function RemoveMemberButton({ companyId, profileId }: { companyId: string; profileId: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await removeCompanyMemberAction(companyId, profileId);
          router.refresh();
        })
      }
      className="text-xs font-medium text-slate-400 hover:text-red-600"
    >
      {isPending ? "..." : "Retirer"}
    </button>
  );
}

function RevokeInvitationButton({ invitationId }: { invitationId: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await revokeCompanyMemberInvitationAction(invitationId);
          router.refresh();
        })
      }
      className="text-xs font-medium text-slate-400 hover:text-red-600"
    >
      {isPending ? "..." : "Révoquer"}
    </button>
  );
}

export function CompanyMembersManager({
  companyId,
  members,
  invitations,
}: {
  companyId: string;
  members: MemberRow[];
  invitations: InvitationRow[];
}) {
  const [state, formAction] = useActionState(inviteCompanyMemberAction, initialState);
  const { showToast } = useToast();
  const [lastLink, setLastLink] = useState<string | null>(null);

  useOnActionSuccess(state, setLastLink);

  useEffect(() => {
    if (state?.success) {
      showToast("Invitation créée.", "success");
    }
  }, [state, showToast]);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase text-slate-500">Membres actifs</p>
        {members.map((m) => (
          <div key={m.profile_id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
            <div>
              <p className="text-sm font-medium text-slate-900">
                {m.profile?.first_name} {m.profile?.last_name}
              </p>
              <p className="text-xs text-slate-500">{m.profile?.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <MemberRoleSelect companyId={companyId} profileId={m.profile_id} role={m.role} />
              {m.role !== "owner" && <RemoveMemberButton companyId={companyId} profileId={m.profile_id} />}
            </div>
          </div>
        ))}
      </div>

      {invitations.length > 0 && (
        <div className="space-y-2 border-t border-slate-100 pt-4">
          <p className="text-xs font-medium uppercase text-slate-500">Invitations en attente</p>
          {invitations.map((inv) => (
            <div key={inv.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
              <div>
                <p className="text-sm text-slate-800">{inv.email}</p>
                <p className="text-xs text-slate-500">{COMPANY_MEMBER_ROLE_LABELS[inv.role]}</p>
              </div>
              <div className="flex items-center gap-2">
                <CompanyInvitationStatusBadge status={inv.status} />
                {inv.status === "pending" && <RevokeInvitationButton invitationId={inv.id} />}
              </div>
            </div>
          ))}
        </div>
      )}

      <form action={formAction} className="space-y-3 border-t border-slate-100 pt-4">
        <input type="hidden" name="companyId" value={companyId} />
        {state && !state.success && <Alert variant="error">{state.error}</Alert>}
        {lastLink && (
          <Alert variant="success">
            Invitation créée. Transmettez ce lien sécurisé à la personne invitée :
            <br />
            <code className="mt-1 block break-all text-xs">{lastLink}</code>
          </Alert>
        )}
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="E-mail NEYAM" htmlFor="email" required>
            <Input id="email" name="email" type="email" required />
          </Field>
          <Field label="Rôle" htmlFor="role" required>
            <Select id="role" name="role" defaultValue="recruiter">
              {ROLES.filter((r) => r !== "owner").map((r) => (
                <option key={r} value={r}>
                  {COMPANY_MEMBER_ROLE_LABELS[r]}
                </option>
              ))}
            </Select>
          </Field>
          <div className="flex items-end">
            <SubmitButton size="sm" pendingLabel="Envoi...">
              Inviter ce membre
            </SubmitButton>
          </div>
        </div>
      </form>
    </div>
  );
}
