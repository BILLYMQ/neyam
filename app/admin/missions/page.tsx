import type { Metadata } from "next";
import { ComingSoon } from "@/components/dashboard/coming-soon";

export const metadata: Metadata = { title: "Missions" };

export default function Page() {
  return <ComingSoon title="Missions" />;
}
