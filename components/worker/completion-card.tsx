import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { VerificationStatusBadge } from "@/components/ui/status-badge";
import { SubmitCandidacyButton } from "@/components/worker/submit-candidacy-button";
import type { ProfileCompletion } from "@/lib/workers/completion";
import type { WorkerVerificationStatus } from "@/types";

interface CompletionCardProps {
  completion: ProfileCompletion;
  verificationStatus: WorkerVerificationStatus;
}

export function CompletionCard({ completion, verificationStatus }: CompletionCardProps) {
  const canSubmit =
    completion.isReadyToSubmit &&
    (verificationStatus === "not_submitted" || verificationStatus === "rejected");

  return (
    <Card>
      <CardContent>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">Profil complété</p>
            <p className="text-2xl font-bold text-slate-900">{completion.percentage} %</p>
          </div>
          <VerificationStatusBadge status={verificationStatus} />
        </div>

        <Progress value={completion.percentage} className="mt-4" />

        <ul className="mt-6 space-y-2.5">
          {completion.items.map((item) => (
            <li key={item.key} className="flex items-center gap-2.5 text-sm">
              <span
                className={
                  item.done
                    ? "flex h-5 w-5 flex-none items-center justify-center rounded-full bg-emerald-100 text-emerald-600"
                    : "flex h-5 w-5 flex-none items-center justify-center rounded-full bg-slate-100 text-slate-400"
                }
              >
                {item.done ? (
                  <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path
                      fillRule="evenodd"
                      d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0l-3.5-3.5a1 1 0 111.4-1.4l2.8 2.8 6.8-6.8a1 1 0 011.4 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                )}
              </span>
              <span className={item.done ? "text-slate-700" : "text-slate-500"}>{item.label}</span>
            </li>
          ))}
        </ul>

        {canSubmit && (
          <div className="mt-6 border-t border-slate-100 pt-6">
            <SubmitCandidacyButton />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
