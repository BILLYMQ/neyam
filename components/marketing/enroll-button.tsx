"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { enrollInCourseAction } from "@/lib/actions/training";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function EnrollButton({ courseId }: { courseId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleEnroll() {
    setError(null);
    startTransition(async () => {
      const result = await enrollInCourseAction(courseId);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setSuccess(true);
      router.refresh();
    });
  }

  if (success) {
    return <Alert variant="success">Inscription confirmée !</Alert>;
  }

  return (
    <div className="space-y-3">
      {error && <Alert variant="error">{error}</Alert>}
      <Button size="sm" onClick={handleEnroll} disabled={isPending}>
        {isPending ? "Inscription..." : "S'inscrire à cette formation"}
      </Button>
    </div>
  );
}
