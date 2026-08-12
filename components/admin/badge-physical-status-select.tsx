"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setBadgePhysicalStatusAction } from "@/lib/actions/badges";
import { Select } from "@/components/ui/select";
import { PHYSICAL_CARD_STATUS_LABELS } from "@/lib/constants";
import { PHYSICAL_CARD_STATUSES } from "@/lib/validations/training";
import type { PhysicalCardStatus } from "@/types";

export function BadgePhysicalStatusSelect({
  badgeId,
  status,
}: {
  badgeId: string;
  status: PhysicalCardStatus;
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleChange(value: PhysicalCardStatus) {
    startTransition(async () => {
      await setBadgePhysicalStatusAction(badgeId, value);
      router.refresh();
    });
  }

  return (
    <Select
      value={status}
      disabled={isPending}
      onChange={(e) => handleChange(e.target.value as PhysicalCardStatus)}
      className="w-56"
    >
      {PHYSICAL_CARD_STATUSES.map((s) => (
        <option key={s} value={s}>
          {PHYSICAL_CARD_STATUS_LABELS[s]}
        </option>
      ))}
    </Select>
  );
}
