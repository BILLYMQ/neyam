import { Card, CardContent } from "@/components/ui/card";

interface ComingSoonProps {
  title: string;
  message?: string;
}

export function ComingSoon({ title, message }: ComingSoonProps) {
  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
      <Card className="mt-6">
        <CardContent className="flex flex-col items-center py-16 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <p className="text-sm font-medium text-slate-800">
            {message ?? "Cette fonctionnalité sera disponible dans une prochaine phase."}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
