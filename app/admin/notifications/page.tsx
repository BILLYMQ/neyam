import type { Metadata } from "next";
import { ComingSoon } from "@/components/dashboard/coming-soon";

export const metadata: Metadata = { title: "Notifications" };

export default function Page() {
  return <ComingSoon title="Notifications" />;
}
