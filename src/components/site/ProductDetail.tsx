"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Layers,
  MessageCircle,
  PackageSearch,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { ProductCard } from "@/components/site/ProductCard";
import { ProductGallery } from "@/components/site/ProductGallery";
import { Reveal } from "@/components/Reveal";
import { formatRupiah } from "@/lib/format";
import { getCategoryIcon } from "@/lib/icons";
import { useStore } from "@/lib/store";
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp";

interface ProductDetailProps {
  slug: string;
}

function renderDescription(text: string): ReactNode[] {
  const lines = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const nodes: ReactNode[] = [];
  let bullets: string[] = [];

  const flush = () => {
    if (bullets.length === 0) return;
    nodes.push(
      <ul key={`ul-${nodes.length}`} className="space-y-2.5">
        {bullets.map((item, index) => (
          <li key={index} className="flex items-start gap-3 text-sm leading-relaxed text-white/65">
            <span className="mt-2 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
              <Check size={10} strokeWidth={3} />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>,
    );
    bullets = [];
  };

  lines.forEach((line) => {
    if (line.startsWith("- ") || line.startsWith("• ")) {
      bullets.push(line.slice(2).trim());
      return;
    }
    flush();
    if (line.endsWith(":")) {
      nodes.push(
        <p
          key={`label-${nodes.length}`}
          className="pt-2 font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-brand"
        >
          {line}
        </p>,
      );
    } else {
      nodes.push(
        <p key={`p-${nodes.length}`} className="text-sm leading-7 text-white/60">
          {line}
        </p>,
      );
    }
  });
  flush();
  return nodes;
}

function DetailSkeleton() {
  return (
    <div className="shell pb-10">
      <div className="h-4 w-64 animate-pulse rounded-full bg-white/[0.05]" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div className="space-y-4">
          <div className="aspect-[4/3] animate-pulse rounded-[30px] border border-white/[0.06] bg-white/[0.035]" />
          <div className="flex gap-3">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-[76px] w-[104px] animate-pulse rounded-2xl bg-white/[0.04]"
              />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-7 w-32 animate-pulse rounded-full bg-white/[0.05]" />
          <div className="h-12 w-4/5 animate-pulse rounded-2xl bg-white/[0.06]" />
          <div className="h-4 w-full animate-pulse rounded-full bg-white/[0.04]" />
          <div className="h-4 w-2/3 animate-pulse rounded-full bg-white/[0.04]" />
          <div className="mt-6 h-28 animate-pulse rounded-3xl border border-white/[0.06] bg-white/[0.035]" />
          <div className="flex gap-3">
            <div className="h-12 w-48 animate-pulse rounded-full bg-brand/20" />
            <div className="h-12 w-40 animate-pulse rounded-full bg-white/[0.05]" />
          </div>
          <div className="mt-5 h-56 animate-pulse rounded-3xl border border-white/[0.06] bg-white/[0.025]" />
        </div>
      </div>
    </div>
  );
}

export function ProductDetail({ slug }: ProductDetailProps) {
  const { products, categories, ready } = useStore();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const [idCopyState, setIdCopyState] = useState<"idle" | "copied" | "error">("idle");

  const product = useMemo(
    () => products.find((item) => item.slug === slug && item.status === "active"),
    [products, slug],
  );
  const category = useMemo(
    () => categories.find((item) => item.id === product?.categoryId),
    [categories, product],
  );

  useEffect(() => {
    if (copyState === "idle") return;
    const timer = window.setTimeout(() => setCopyState("idle"), 2600);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  useEffect(() => {
    if (idCopyState === "idle") return;
    const timer = window.setTimeout(() => setIdCopyState("idle"), 2600);
    return () => window.clearTimeout(timer);
  }, [idCopyState]);

  const related = useMemo(() => {
    if (!product) return [];
    const active = products.filter(
      (item) => item.status === "active" && item.id !== product.id,
    );
    const sameCategory = active.filter((item) => item.categoryId === product.categoryId);
    const others = active.filter((item) => item.categoryId !== product.categoryId);
    return [...sameCategory, ...others].slice(0, 4);
  }, [products, product]);

  if (!ready) {
    return (
      <section className="relative overflow-hidden pb-16 pt-28 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_rgba(76,29,149,0.28),_transparent_58%)]" />
        <DetailSkeleton />
      </section>
    );
  }

  if (!product) {
    return (
      <section className="relative overflow-hidden pb-16 pt-32 sm:pt-40">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_rgba(76,29,149,0.28),_transparent_58%)]" />
        <div className="shell">
          <div className="panel mx-auto flex max-w-xl flex-col items-center px-6 py-14 text-center sm:px-10">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-brand">
              <PackageSearch size={28} />
            </span>
            <span className="eyebrow mt-6">Item tidak tersedia</span>
            <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Produk tidak ditemukan
            </h1>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/55">
              Item ini mungkin sudah dihapus, diubah menjadi draft, atau tautannya
              tidak lagi berlaku. Jelajahi katalog untuk melihat item aktif lainnya.
            </p>
            <Link href="/katalog" className="btn-primary mt-7">
              <ArrowLeft size={16} />
              Kembali ke Katalog
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const images = [
    product.mainImage,
    ...product.previewImages.filter((image) => image && image !== product.mainImage),
  ];
  const CategoryIcon = getCategoryIcon(category?.icon);
  const orderUrl = buildWhatsAppOrderUrl({
    productId: product.productId,
    name: product.name,
    categoryName: category?.name ?? "",
    price: product.price,
  });

  async function copyProductId() {
    if (!product) return;
    try {
      await navigator.clipboard.writeText(product.productId);
      setIdCopyState("copied");
    } catch {
      setIdCopyState("error");
    }
  }

  async function copyDetails() {
    if (!product) return;
    const lines = [
      product.name,
      `ID Item: ${product.productId}`,
      `Kategori: ${category?.name ?? "-"}`,
      `Harga: ${formatRupiah(product.price)}`,
      product.shortDescription,
      `Tautan: ${window.location.href}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  }

  return (
    <>
      <section className="relative overflow-hidden pb-16 pt-28 sm:pt-32 lg:pt-36">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(76,29,149,0.32),_transparent_56%),linear-gradient(180deg,#0B0716_0%,#07050D_55%)]" />
          <div className="bg-grid fade-mask-b absolute inset-x-0 top-0 h-[460px] opacity-40" />
          <div className="absolute -left-32 top-24 h-96 w-96 rounded-full bg-brand/15 blur-[120px]" />
        </div>

        <div className="shell">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap text-xs text-white/40 scrollbar-none"
          >
            <Link href="/" className="transition hover:text-white">
              Beranda
            </Link>
            <span className="text-white/20">/</span>
            <Link href="/katalog" className="transition hover:text-white">
              Katalog
            </Link>
            {category ? (
              <>
                <span className="text-white/20">/</span>
                <Link
                  href={`/katalog?kategori=${encodeURIComponent(category.slug)}`}
                  className="transition hover:text-white"
                >
                  {category.name}
                </Link>
              </>
            ) : null}
            <span className="text-white/20">/</span>
            <span className="max-w-[190px] truncate text-white/70 sm:max-w-xs">
              {product.name}
            </span>
          </nav>

          <div className="mt-7 grid gap-9 lg:grid-cols-[1.04fr_0.96fr] lg:items-start lg:gap-12 xl:gap-16">
            <div className="min-w-0 lg:sticky lg:top-28">
              <ProductGallery images={images} name={product.name} />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href={category ? `/katalog?kategori=${encodeURIComponent(category.slug)}` : "/katalog"}
                  className="chip border-brand/30 bg-brand/10 text-brand transition hover:border-brand/60 hover:bg-brand/20"
                >
                  {CategoryIcon ? <CategoryIcon size={12} /> : null}
                  {category?.name ?? "Item Digital"}
                </Link>
                <span className="chip border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Aktif · Stok digital
                </span>
                <button
                  type="button"
                  onClick={copyProductId}
                  title="Salin ID produk"
                  aria-label={`Salin ID produk ${product.productId}`}
                  className="chip border-white/10 bg-white/[0.04] font-mono text-white/65 transition hover:border-brand/50 hover:text-white"
                >
                  {idCopyState === "copied" ? (
                    <>
                      <Check size={12} className="text-emerald-300" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy size={12} className="text-brand" />
                      {product.productId}
                    </>
                  )}
                </button>
              </div>

              <h1 className="mt-5 font-display text-[32px] font-extrabold leading-[1.08] tracking-[-0.035em] text-white sm:text-4xl lg:text-[46px]">
                {product.name}
              </h1>
              <p className="mt-4 text-[15px] leading-relaxed text-white/60 sm:text-base sm:leading-8">
                {product.shortDescription}
              </p>

              <div className="panel relative mt-7 overflow-hidden p-5 sm:p-6">
                <div
                  className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-brand/25 blur-3xl"
                  aria-hidden="true"
                />
                <div className="relative flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-white/40">
                      Harga item
                    </p>
                    <p className="mt-1.5 font-display text-[34px] font-extrabold leading-none tracking-[-0.03em] text-white sm:text-[40px]">
                      {formatRupiah(product.price)}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-[11px] text-white/50">
                    <ShieldCheck size={13} className="text-brand" />
                    Item digital terkurasi
                  </span>
                </div>

                <div className="relative mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <a
                    href={orderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary flex-1 px-6 py-3.5"
                  >
                    <MessageCircle size={17} />
                    Pesan Sekarang
                  </a>
                  <button
                    type="button"
                    onClick={copyDetails}
                    className="btn-secondary px-5 py-3.5"
                  >
                    {copyState === "copied" ? (
                      <>
                        <Check size={16} />
                        Detail disalin
                      </>
                    ) : copyState === "error" ? (
                      <>
                        <TriangleAlert size={15} />
                        Gagal menyalin
                      </>
                    ) : (
                      <>
                        <Copy size={15} />
                        Salin Detail
                      </>
                    )}
                  </button>
                  <Link href="/katalog" className="btn-secondary px-5 py-3.5">
                    <ArrowLeft size={16} />
                    Katalog
                  </Link>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-xs leading-relaxed text-white/40">
                <Sparkles size={14} className="mt-0.5 shrink-0 text-brand" />
                <p>
                  Tekan Pesan Sekarang untuk membuka WhatsApp dengan detail item {" "}
                  {product.productId} yang sudah terisi otomatis. Periksa kembali pesan
                  lalu kirim ke {category ? "KraiStore" : "toko"}.
                </p>
              </div>

              <div className="mt-8">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-brand">
                    <Layers size={15} />
                  </span>
                  <h2 className="font-display text-lg font-semibold tracking-tight text-white">
                    Deskripsi Produk
                  </h2>
                </div>
                <div className="mt-4 space-y-3.5">{renderDescription(product.description)}</div>
              </div>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {[
                  { icon: CheckCircle2, title: "Detail lengkap", text: "Isi paket dan catatan jelas" },
                  { icon: Layers, title: `${images.length} gambar`, text: "Galeri utama dan preview" },
                  { icon: ShieldCheck, title: "Status aktif", text: "Tampil di katalog toko" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5"
                    >
                      <Icon size={15} className="text-brand" />
                      <p className="mt-2.5 font-display text-xs font-semibold text-white">
                        {item.title}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-white/40">{item.text}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="relative pb-6 sm:pb-10">
          <div className="shell">
            <Reveal className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="eyebrow">
                  <span className="h-1 w-1 rounded-full bg-brand" />
                  Rekomendasi
                </span>
                <h2 className="mt-4 font-display text-2xl font-bold tracking-[-0.03em] text-white sm:text-3xl">
                  Item lain yang mungkin cocok.
                </h2>
              </div>
              <Link
                href={category ? `/katalog?kategori=${encodeURIComponent(category.slug)}` : "/katalog"}
                className="group inline-flex items-center gap-2 self-start font-display text-sm font-semibold text-white/60 transition hover:text-white sm:self-auto"
              >
                {category ? `Semua ${category.name}` : "Semua katalog"}
                <ArrowUpRight
                  size={15}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </Reveal>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item, index) => (
                <Reveal key={item.id} delay={index * 60} className="h-full">
                  <ProductCard
                    product={item}
                    category={categories.find((entry) => entry.id === item.categoryId)}
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
