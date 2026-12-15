import type { Metadata } from "next";
import { ProductDetail } from "@/components/site/ProductDetail";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const readable = slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  return {
    title: readable || "Detail Produk",
    description: "Detail item digital pilihan KraiStore lengkap dengan galeri gambar.",
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  return (
    <div className="relative min-h-screen">
      <SiteHeader />
      <main>
        <ProductDetail slug={slug} />
      </main>
      <SiteFooter />
    </div>
  );
}
