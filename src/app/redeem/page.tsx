import type { Metadata } from "next";
import { PageIntro } from "@/components/site/PageIntro";
import { RedeemForm } from "@/components/site/RedeemForm";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export const metadata: Metadata = {
  title: "Redeem Code",
  description:
    "Klaim hasil pembelian Anda dengan kode redeem untuk mendapatkan produk, link unduhan, ID pembelian, dan resi pembelian.",
};

export default function RedeemPage() {
  return (
    <div className="relative min-h-screen">
      <SiteHeader />
      <main>
        <PageIntro
          eyebrow="Redeem Code"
          title={
            <>
              Klaim hasil pembelian dengan <span className="text-gradient">kode redeem.</span>
            </>
          }
          description="Masukkan kode redeem yang Anda terima dan User ID Anda. Setelah berhasil, Anda langsung mendapatkan produk, link unduhan, ID pembelian, dan resi pembelian."
        />
        <RedeemForm />
      </main>
      <SiteFooter />
    </div>
  );
}
