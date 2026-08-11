import type { Metadata } from "next";
import { ComingSoon } from "@/components/dashboard/coming-soon";

export const metadata: Metadata = { title: "Mes demandes" };

export default function Page() {
  return <ComingSoon title="Mes demandes" />;
}
