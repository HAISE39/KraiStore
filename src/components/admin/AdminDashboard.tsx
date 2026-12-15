"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  FolderKanban,
  Info,
  Check,
  Copy,
  Package,
  Pencil,
  Plus,
  Settings,
} from "lucide-react";
import { Brand } from "@/components/Brand";
import { AdminLoading } from "@/components/admin/AdminLoading";
import { cn, formatDate, formatNumber, formatRupiah } from "@/lib/format";
import { useStore } from "@/lib/store";

const STAT_TONES = {
  brand: "border-brand/25 bg-brand/10 text-brand",
  violet: "border-violet-400/25 bg-violet-500/10 text-violet-200",
  emerald: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
  amber: "border-amber-400/25 bg-amber-400/10 text-amber-200",
};

export function AdminDashboard() {
  const { products, categories, settings, ready } = useStore();
  const [today, setToday] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!copiedId) return;
    const timer = window.setTimeout(() => setCopiedId(null), 2000);
    return () => window.clearTimeout(timer);
  }, [copiedId]);

  async function copyProductId(productId: string, key: string) {
    try {
      await navigator.clipboard.writeText(productId);
      setCopiedId(key);
    } catch {
      // Clipboard tidak tersedia: admin tetap bisa menyalin ID secara manual.
    }
  }

  useEffect(() => {
    setToday(
      new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    );
  }, []);

  const stats = useMemo(() => {
    const active = products.filter((product) => product.status === "active").length;
    const draft = products.filter((product) => product.status === "draft").length;
    return {
      totalProducts: products.length,
      totalCategories: categories.length,
      active,
      draft,
    };
  }, [products, categories]);

  const recentProducts = useMemo(
    () => [...products].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 5),
    [products],
  );

  const categorySummary = useMemo(() => {
    const max = Math.max(
      1,
      ...categories.map(
        (category) => products.filter((product) => product.categoryId === category.id).length,
      ),
    );
    return [...categories]
      .map((category) => {
        const count = products.filter((product) => product.categoryId === category.id).length;
        const active = products.filter(
          (product) => product.categoryId === category.id && product.status === "active",
        ).length;
        return { category, count, active, percent: Math.round((count / max) * 100) };
      })
      .sort((a, b) => b.count - a.count);
  }, [categories, products]);

  if (!ready) return <AdminLoading />;

  const cards = [
    {
      label: "Total Produk",
      value: stats.totalProducts,
      caption: "Semua produk di katalog",
      icon: Package,
      tone: "brand" as const,
      href: "/admin/products",
    },
    {
      label: "Total Kategori",
      value: stats.totalCategories,
      caption: "Kategori aktif di toko",
      icon: FolderKanban,
      tone: "violet" as const,
      href: "/admin/categories",
    },
    {
      label: "Produk Aktif",
      value: stats.active,
      caption: "Tampil di frontend",
      icon: CheckCircle2,
      tone: "emerald" as const,
      href: "/admin/products",
    },
    {
      label: "Produk Draft",
      value: stats.draft,
      caption: "Disembunyikan dari toko",
      icon: Clock3,
      tone: "amber" as const,
      href: "/admin/products",
    },
  ];

  return (
    <div>
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-display text-[10px] font-semibold uppercase tracking-[0.24em] text-brand">
            Dashboard
          </p>
          <h1 className="mt-2 font-display text-[28px] font-extrabold leading-tight tracking-[-0.035em] text-white sm:text-[34px]">
            Selamat datang kembali, Admin.
          </h1>
          <p className="mt-2 text-sm text-white/45">
            {today ? `Hari ini ${today}. ` : ""}
            Berikut ringkasan katalog {settings.storeName} saat ini.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/admin/categories" className="btn-secondary">
            <FolderKanban size={15} />
            Kelola Kategori
          </Link>
          <Link href="/admin/products/new" className="btn-primary">
            <Plus size={16} />
            Tambah Produk
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.075] bg-white/[0.028] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:bg-white/[0.04]"
            >
              <div
                className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-brand/10 blur-2xl transition-all group-hover:bg-brand/20"
                aria-hidden="true"
              />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">
                    {card.label}
                  </p>
                  <p className="mt-3 font-display text-[38px] font-extrabold leading-none tracking-[-0.04em] text-white">
                    {formatNumber(card.value)}
                  </p>
                </div>
                <span
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border",
                    STAT_TONES[card.tone],
                  )}
                >
                  <Icon size={19} />
                </span>
              </div>
              <div className="relative mt-4 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
                <span className="text-[11px] text-white/40">{card.caption}</span>
                <ArrowUpRight
                  size={14}
                  className="text-white/25 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand"
                />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.35fr_0.85fr]">
        <section className="admin-card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
            <div>
              <h2 className="font-display text-base font-semibold tracking-tight text-white">
                Produk Terbaru
              </h2>
              <p className="mt-0.5 text-xs text-white/40">
                Diurutkan berdasarkan perubahan terakhir.
              </p>
            </div>
            <Link
              href="/admin/products"
              className="inline-flex shrink-0 items-center gap-1.5 font-display text-xs font-semibold text-brand transition hover:text-white"
            >
              Lihat semua
              <ArrowUpRight size={13} />
            </Link>
          </div>

          {recentProducts.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-brand">
                <Package size={20} />
              </span>
              <p className="mt-4 font-display text-sm font-semibold text-white">
                Belum ada produk
              </p>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-white/45">
                Tambahkan produk pertama agar katalog toko mulai terisi.
              </p>
              <Link href="/admin/products/new" className="btn-primary mt-5 px-4 py-2.5 text-xs">
                <Plus size={14} />
                Tambah Produk
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-white/[0.055]">
              {recentProducts.map((product) => {
                const category = categories.find((item) => item.id === product.categoryId);
                const active = product.status === "active";
                return (
                  <li
                    key={product.id}
                    className="flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-white/[0.02] sm:px-5"
                  >
                    <img
                      src={product.mainImage}
                      alt=""
                      className="h-12 w-12 shrink-0 rounded-xl border border-white/[0.08] bg-[#0B0716] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="shrink-0 font-mono text-[10px] font-semibold tracking-[0.06em] text-brand">
                          {product.productId}
                        </span>
                        <button
                          type="button"
                          onClick={() => void copyProductId(product.productId, product.id)}
                          aria-label={`Salin ID produk ${product.productId}`}
                          title="Salin ID"
                          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white/35 transition hover:bg-white/[0.08] hover:text-white"
                        >
                          {copiedId === product.id ? (
                            <Check size={11} className="text-emerald-300" />
                          ) : (
                            <Copy size={11} />
                          )}
                        </button>
                      </div>
                      <p className="truncate font-display text-[13px] font-semibold text-white">
                        {product.name}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-white/40">
                        {category?.name ?? "Tanpa kategori"} · {formatRupiah(product.price)}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "chip hidden shrink-0 sm:inline-flex",
                        active
                          ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                          : "border-amber-400/20 bg-amber-400/10 text-amber-200",
                      )}
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          active ? "bg-emerald-400" : "bg-amber-300",
                        )}
                      />
                      {active ? "Active" : "Draft"}
                    </span>
                    <span className="hidden w-20 shrink-0 text-right text-[11px] text-white/35 lg:block">
                      {formatDate(product.updatedAt)}
                    </span>
                    <Link
                      href={`/admin/products/${product.id}`}
                      aria-label={`Edit ${product.name}`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-white/50 transition hover:border-brand/40 hover:bg-brand hover:text-white"
                    >
                      <Pencil size={13} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="space-y-5">
          <section className="admin-card overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
              <div>
                <h2 className="font-display text-base font-semibold tracking-tight text-white">
                  Ringkasan Kategori
                </h2>
                <p className="mt-0.5 text-xs text-white/40">Sebaran produk per kategori.</p>
              </div>
              <Link
                href="/admin/categories"
                aria-label="Kelola kategori"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-white/50 transition hover:border-brand/40 hover:bg-brand hover:text-white"
              >
                <Settings size={14} />
              </Link>
            </div>
            {categorySummary.length === 0 ? (
              <p className="px-5 py-8 text-center text-xs text-white/40">
                Belum ada kategori yang dibuat.
              </p>
            ) : (
              <ul className="space-y-4 px-5 py-4">
                {categorySummary.map(({ category, count, active, percent }) => (
                  <li key={category.id}>
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="truncate font-display font-semibold text-white/80">
                        {category.name}
                      </span>
                      <span className="shrink-0 tabular-nums text-white/40">
                        {count} produk · {active} aktif
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand to-fuchsia-400/80 transition-all duration-500"
                        style={{ width: `${Math.max(4, percent)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="admin-card relative overflow-hidden p-5">
            <div
              className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-brand/15 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative flex items-start justify-between gap-3">
              <p className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">
                Identitas Toko
              </p>
              <span
                className="h-5 w-5 rounded-full border border-white/20 shadow-inner"
                style={{ backgroundColor: settings.themeColor }}
                title={`Warna tema ${settings.themeColor}`}
              />
            </div>
            <div className="relative mt-4">
              <Brand
                name={settings.storeName}
                logoUrl={settings.logoUrl}
                size="md"
                subtitle="Digital Gaming Store"
              />
            </div>
            <p className="relative mt-3 line-clamp-2 text-xs leading-relaxed text-white/45">
              {settings.description}
            </p>
            <Link
              href="/admin/settings"
              className="relative mt-4 inline-flex items-center gap-1.5 font-display text-xs font-semibold text-brand transition hover:text-white"
            >
              Edit pengaturan toko
              <ArrowUpRight size={13} />
            </Link>
          </section>
        </div>
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5 text-xs leading-relaxed text-white/40">
        <Info size={15} className="mt-0.5 shrink-0 text-brand" />
        <p>
          Tahap prototipe: kategori, produk, dan pengaturan disimpan di penyimpanan
          lokal browser ini, belum di database server. Data akan hilang bila penyimpanan
          browser dibersihkan.
        </p>
      </div>
    </div>
  );
}
