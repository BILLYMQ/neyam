import type { Metadata } from "next";
import { ComingSoon } from "@/components/dashboard/coming-soon";

export const metadata: Metadata = { title: "Demander un service" };

export default function Page() {
  return <ComingSoon title="Demander un service" />;
}
