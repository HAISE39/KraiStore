import type { Metadata } from "next";
import { RedeemManager } from "@/components/admin/RedeemManager";

export const metadata: Metadata = {
  title: "Redeem Code",
  robots: { index: false, follow: false },
};

export default function AdminRedeemPage() {
  return <RedeemManager />;
}
