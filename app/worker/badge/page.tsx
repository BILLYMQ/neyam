import type { Metadata } from "next";
import { ComingSoon } from "@/components/dashboard/coming-soon";

export const metadata: Metadata = { title: "Mon badge" };

export default function Page() {
  return <ComingSoon title="Mon badge" />;
}
