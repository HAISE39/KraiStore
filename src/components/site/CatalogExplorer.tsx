"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { ChevronDown, ListFilter, RotateCcw, Search, X } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { ProductCard } from "@/components/site/ProductCard";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/format";

type SortKey = "newest" | "price-asc" | "price-desc" | "name-asc";

interface CatalogExplorerProps {
  initialCategorySlug?: string;
  showHeading?: boolean;
}

function CatalogSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-[26px] border border-white/[0.06] bg-white/[0.025]"
        >
          <div className="aspect-[4/3] animate-pulse bg-white/[0.04]" />
          <div className="space-y-3 p-5">
            <div className="h-4 w-3/4 animate-pulse rounded-full bg-white/[0.06]" />
            <div className="h-3 w-full animate-pulse rounded-full bg-white/[0.04]" />
            <div className="h-3 w-2/3 animate-pulse rounded-full bg-white/[0.04]" />
            <div className="flex items-center justify-between pt-3">
              <div className="h-6 w-24 animate-pulse rounded-full bg-white/[0.06]" />
              <div className="h-8 w-24 animate-pulse rounded-full bg-white/[0.05]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CatalogExplorer({ initialCategorySlug, showHeading = true }: CatalogExplorerProps) {
  const { products, categories, ready } = useStore();
  const [query, setQuery] = useState("");
  const [categorySlug, setCategorySlug] = useState(initialCategorySlug ?? "all");
  const [sort, setSort] = useState<SortKey>("newest");
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    setCategorySlug(initialCategorySlug ?? "all");
  }, [initialCategorySlug]);

  const activeProducts = useMemo(
    () => products.filter((product) => product.status === "active"),
    [products],
  );

  const categoryById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  );

  const selectedSlug = categories.some((category) => category.slug === categorySlug)
    ? categorySlug
    : "all";

  const filtered = useMemo(() => {
    const selectedCategory =
      selectedSlug === "all"
        ? null
        : categories.find((category) => category.slug === selectedSlug) ?? null;
    const needle = deferredQuery.trim().toLowerCase();

    const list = activeProducts.filter((product) => {
      if (selectedCategory && product.categoryId !== selectedCategory.id) return false;
      if (!needle) return true;
      const categoryName = categoryById.get(product.categoryId)?.name ?? "";
      return [product.name, product.shortDescription, product.description, categoryName]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });

    return [...list].sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "name-asc":
          return a.name.localeCompare(b.name, "id");
        default:
          return b.createdAt - a.createdAt;
      }
    });
  }, [activeProducts, categories, categoryById, deferredQuery, selectedSlug, sort]);

  const totalCount = activeProducts.length;
  const hasFilters = query.trim().length > 0 || selectedSlug !== "all" || sort !== "newest";

  function resetFilters() {
    setQuery("");
    setCategorySlug("all");
    setSort("newest");
  }

  function countForSlug(slug: string): number {
    if (slug === "all") return totalCount;
    const category = categories.find((item) => item.slug === slug);
    if (!category) return 0;
    return activeProducts.filter((product) => product.categoryId === category.id).length;
  }

  return (
    <section id="katalog" className="relative scroll-mt-24">
      {showHeading ? (
        <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="eyebrow">
              <span className="h-1 w-1 rounded-full bg-brand" />
              Katalog Produk
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold leading-[1.1] tracking-[-0.035em] text-white sm:text-4xl lg:text-[44px]">
              Item pilihan, siap masuk koleksi.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/50 sm:text-[15px]">
              Cari item berdasarkan nama, saring sesuai kategori, lalu urutkan
              berdasarkan harga untuk menemukan pilihan terbaik.
            </p>
          </div>
          <div className="glass-bar inline-flex w-fit items-center gap-3 self-start rounded-2xl px-4 py-3 sm:self-auto">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/15 text-brand">
              <ListFilter size={16} />
            </span>
            <div className="leading-tight">
              <p className="font-display text-sm font-bold text-white">
                {ready ? `${filtered.length} item` : "Memuat..."}
              </p>
              <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-white/40">
                Dari {ready ? totalCount : "—"} item aktif
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <div className="panel mb-7 p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari item, kategori, atau kebutuhanmu..."
              aria-label="Cari produk"
              className="input-base h-12 rounded-2xl pl-11 pr-11"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Hapus pencarian"
                className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/[0.07] text-white/50 transition hover:bg-white/[0.12] hover:text-white"
              >
                <X size={13} />
              </button>
            ) : null}
          </div>

          <div className="relative w-full lg:w-[210px]">
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              aria-label="Urutkan produk"
              className="input-base h-12 cursor-pointer appearance-none rounded-2xl pr-10"
            >
              <option value="newest">Terbaru</option>
              <option value="price-asc">Harga terendah</option>
              <option value="price-desc">Harga tertinggi</option>
              <option value="name-asc">Nama A–Z</option>
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-white/40"
            />
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-none">
          <button
            type="button"
            onClick={() => setCategorySlug("all")}
            aria-pressed={selectedSlug === "all"}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 font-display text-xs font-semibold transition-all duration-200",
              selectedSlug === "all"
                ? "border-brand/60 bg-brand text-white shadow-glow-sm"
                : "border-white/10 bg-white/[0.03] text-white/60 hover:border-white/20 hover:text-white",
            )}
          >
            Semua
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[10px]",
                selectedSlug === "all" ? "bg-black/20 text-white" : "bg-white/[0.07] text-white/50",
              )}
            >
              {ready ? countForSlug("all") : "–"}
            </span>
          </button>

          {categories.map((category) => {
            const active = selectedSlug === category.slug;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setCategorySlug(category.slug)}
                aria-pressed={active}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 font-display text-xs font-semibold transition-all duration-200",
                  active
                    ? "border-brand/60 bg-brand text-white shadow-glow-sm"
                    : "border-white/10 bg-white/[0.03] text-white/60 hover:border-white/20 hover:text-white",
                )}
              >
                {category.name}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px]",
                    active ? "bg-black/20 text-white" : "bg-white/[0.07] text-white/50",
                  )}
                >
                  {ready ? countForSlug(category.slug) : "–"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {ready ? (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-white/40">
          <p>
            Menampilkan{" "}
            <span className="font-semibold text-white/75">{filtered.length}</span> dari{" "}
            <span className="font-semibold text-white/75">{totalCount}</span> item aktif
            {selectedSlug !== "all"
              ? ` · ${categories.find((category) => category.slug === selectedSlug)?.name ?? ""}`
              : ""}
            {query.trim() ? ` · "${query.trim()}"` : ""}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 font-display text-xs font-semibold text-brand transition hover:text-white"
            >
              <RotateCcw size={12} />
              Reset filter
            </button>
          ) : null}
        </div>
      ) : null}

      {!ready ? (
        <CatalogSkeleton />
      ) : filtered.length === 0 ? (
        <div className="panel flex flex-col items-center justify-center px-6 py-16 text-center sm:py-20">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-brand">
            <Search size={26} />
          </span>
          <h3 className="mt-5 font-display text-xl font-semibold text-white">
            {totalCount === 0 ? "Belum ada produk aktif" : "Item tidak ditemukan"}
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-white/50">
            {totalCount === 0
              ? "Admin belum mengaktifkan produk apa pun. Tambahkan atau aktifkan produk melalui admin panel."
              : "Coba kata kunci lain atau longgarkan filter kategori untuk melihat lebih banyak item."}
          </p>
          {hasFilters ? (
            <button type="button" onClick={resetFilters} className="btn-secondary mt-6">
              <RotateCcw size={14} />
              Reset pencarian & filter
            </button>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product, index) => (
            <Reveal key={product.id} delay={Math.min(index * 55, 330)} className="h-full">
              <ProductCard
                product={product}
                category={categoryById.get(product.categoryId)}
              />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
