import type { Metadata } from "next";
import { CatalogExplorer } from "@/components/site/CatalogExplorer";
import { PageIntro } from "@/components/site/PageIntro";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export const metadata: Metadata = {
  title: "Katalog",
  description:
    "Jelajahi katalog item digital KraiStore. Cari berdasarkan nama, saring kategori, dan urutkan berdasarkan harga.",
};

export default async function KatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string | string[] }>;
}) {
  const params = await searchParams;
  const initialCategorySlug =
    typeof params.kategori === "string" ? params.kategori : undefined;

  return (
    <div className="relative min-h-screen">
      <SiteHeader />
      <main>
        <PageIntro
          eyebrow="Katalog KraiStore"
          title={
            <>
              Semua item, <span className="text-gradient">satu tempat.</span>
            </>
          }
          description="Telusuri koleksi item digital KraiStore. Gunakan pencarian, filter kategori, dan urutan harga untuk menemukan pilihan yang paling sesuai."
        />
        <div className="shell pb-6">
          <CatalogExplorer initialCategorySlug={initialCategorySlug} showHeading={false} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
