"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateUniformOrderStatusAction } from "@/lib/actions/uniforms";
import { Select } from "@/components/ui/select";
import { UNIFORM_ORDER_STATUS_LABELS } from "@/lib/constants";
import { UNIFORM_ORDER_STATUSES } from "@/lib/validations/training";
import type { UniformOrderStatus } from "@/types";

export function UniformOrderStatusSelect({ orderId, status }: { orderId: string; status: UniformOrderStatus }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleChange(value: UniformOrderStatus) {
    startTransition(async () => {
      await updateUniformOrderStatusAction(orderId, value);
      router.refresh();
    });
  }

  return (
    <Select
      value={status}
      disabled={isPending}
      onChange={(e) => handleChange(e.target.value as UniformOrderStatus)}
      className="w-40"
    >
      {UNIFORM_ORDER_STATUSES.map((s) => (
        <option key={s} value={s}>
          {UNIFORM_ORDER_STATUS_LABELS[s]}
        </option>
      ))}
    </Select>
  );
}
