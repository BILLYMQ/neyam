import type { Metadata } from "next";
import { ComingSoon } from "@/components/dashboard/coming-soon";

export const metadata: Metadata = { title: "Trouver un professionnel" };

export default function Page() {
  return <ComingSoon title="Trouver un professionnel" />;
}
