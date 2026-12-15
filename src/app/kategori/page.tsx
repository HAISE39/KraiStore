import type { Metadata } from "next";
import { CategoryShowcase } from "@/components/site/CategoryShowcase";
import { PageIntro } from "@/components/site/PageIntro";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export const metadata: Metadata = {
  title: "Kategori",
  description:
    "Lihat semua kategori item digital KraiStore: Game Items, Account, Currency, Equipment, dan lainnya.",
};

export default function KategoriPage() {
  return (
    <div className="relative min-h-screen">
      <SiteHeader />
      <main>
        <PageIntro
          eyebrow="Kategori"
          title={
            <>
              Temukan item dari <span className="text-gradient">kategori yang tepat.</span>
            </>
          }
          description="Setiap kategori memiliki karakter dan koleksinya sendiri. Pilih salah satu untuk langsung membuka katalog dengan filter kategori tersebut."
        />
        <div className="shell pb-2 pt-2">
          <CategoryShowcase showHeading={false} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
