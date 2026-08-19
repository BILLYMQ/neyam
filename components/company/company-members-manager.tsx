"use client";

import { useActionState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  addCompanyMemberAction,
  removeCompanyMemberAction,
  updateCompanyMemberRoleAction,
} from "@/lib/actions/companies";
import { useToast } from "@/components/ui/toast";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { COMPANY_MEMBER_ROLE_LABELS } from "@/lib/constants";
import type { ActionResult, CompanyMemberRole, Profile } from "@/types";

const ROLES: CompanyMemberRole[] = ["owner", "recruiter", "manager", "viewer"];
const initialState: ActionResult | null = null;

interface MemberRow {
  profile_id: string;
  role: CompanyMemberRole;
  profile: Pick<Profile, "first_name" | "last_name" | "email">;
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

export function CompanyMembersManager({
  companyId,
  members,
}: {
  companyId: string;
  members: MemberRow[];
}) {
  const [state, formAction] = useActionState(addCompanyMemberAction, initialState);
  const { showToast } = useToast();

  useEffect(() => {
    if (state?.success) showToast("Membre ajouté.", "success");
  }, [state, showToast]);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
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

      <form action={formAction} className="space-y-3 border-t border-slate-100 pt-4">
        <input type="hidden" name="companyId" value={companyId} />
        {state && !state.success && <Alert variant="error">{state.error}</Alert>}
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
            <SubmitButton size="sm" pendingLabel="Ajout...">
              Ajouter ce membre
            </SubmitButton>
          </div>
        </div>
      </form>
    </div>
  );
}
