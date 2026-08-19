import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EMPLOYMENT_TYPE_LABELS, WORKPLACE_TYPE_LABELS } from "@/lib/constants";
import { formatSalaryRange } from "@/lib/jobs/format";
import type { EmploymentType, SalaryPeriod, WorkplaceType } from "@/types";

interface JobPostCardProps {
  href: string;
  title: string;
  companyName: string;
  city: string | null;
  employmentType: EmploymentType;
  workplaceType?: WorkplaceType;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryPeriod?: SalaryPeriod;
  currency?: string;
  publishedAt?: string | null;
  matchesSkill?: boolean;
  matchesCity?: boolean;
}

export function JobPostCard({
  href,
  title,
  companyName,
  city,
  employmentType,
  workplaceType,
  salaryMin,
  salaryMax,
  salaryPeriod = "monthly",
  currency = "XAF",
  matchesSkill,
  matchesCity,
}: JobPostCardProps) {
  const salary = formatSalaryRange(salaryMin, salaryMax, salaryPeriod, currency);

  return (
    <Link href={href}>
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardContent>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="blue">{EMPLOYMENT_TYPE_LABELS[employmentType]}</Badge>
            {workplaceType && <Badge tone="slate">{WORKPLACE_TYPE_LABELS[workplaceType]}</Badge>}
            {matchesSkill && <Badge tone="green">Compétence correspondante</Badge>}
            {matchesCity && <Badge tone="green">Près de vous</Badge>}
          </div>
          <h2 className="mt-3 text-base font-semibold text-slate-900">{title}</h2>
          <p className="mt-1 text-sm text-slate-600">{companyName}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            {city && (
              <span className="flex items-center gap-1">
                <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M10 18s6-5.7 6-10a6 6 0 10-12 0c0 4.3 6 10 6 10zm0-7a3 3 0 100-6 3 3 0 000 6z"
                    clipRule="evenodd"
                  />
                </svg>
                {city}
              </span>
            )}
            {salary && <span className="font-medium text-slate-700">{salary}</span>}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
