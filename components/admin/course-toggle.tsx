"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleCourseActiveAction } from "@/lib/actions/training";
import { Button } from "@/components/ui/button";

export function CourseToggle({ courseId, isActive }: { courseId: string; isActive: boolean }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function toggle() {
    startTransition(async () => {
      await toggleCourseActiveAction(courseId, !isActive);
      router.refresh();
    });
  }

  return (
    <Button variant="outline" size="sm" onClick={toggle} disabled={isPending}>
      {isPending ? "..." : isActive ? "Désactiver" : "Activer"}
    </Button>
  );
}
