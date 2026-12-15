"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  Copy,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { AdminLoading } from "@/components/admin/AdminLoading";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Toast, type NoticeState } from "@/components/admin/Toast";
import { cn, formatRupiah } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Product, ProductStatus } from "@/lib/types";

type StatusFilter = "all" | ProductStatus;

export function ProductsManager() {
  const { products, categories, ready, deleteProduct, setProductStatus } = useStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!copiedId) return;
    const timer = window.setTimeout(() => setCopiedId(null), 2000);
    return () => window.clearTimeout(timer);
  }, [copiedId]);

  const categoryById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  );

  const counts = useMemo(
    () => ({
      all: products.length,
      active: products.filter((product) => product.status === "active").length,
      draft: products.filter((product) => product.status === "draft").length,
    }),
    [products],
  );

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return [...products]
      .filter((product) => {
        if (statusFilter !== "all" && product.status !== statusFilter) return false;
        if (categoryFilter !== "all" && product.categoryId !== categoryFilter) return false;
        if (!needle) return true;
        const categoryName = categoryById.get(product.categoryId)?.name ?? "";
        return [product.productId, product.name, product.slug, product.shortDescription, categoryName]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      })
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [products, search, statusFilter, categoryFilter, categoryById]);

  const hasFilters = search.trim().length > 0 || statusFilter !== "all" || categoryFilter !== "all";

  function resetFilters() {
    setSearch("");
    setStatusFilter("all");
    setCategoryFilter("all");
  }

  async function copyProductId(product: Product) {
    try {
      await navigator.clipboard.writeText(product.productId);
      setCopiedId(product.id);
    } catch {
      setNotice({ tone: "error", message: "Gagal menyalin ID produk. Salin secara manual." });
    }
  }

  function toggleStatus(product: Product) {
    const next: ProductStatus = product.status === "active" ? "draft" : "active";
    setProductStatus(product.id, next);
    setNotice({
      tone: "success",
      message: `"${product.name}" diubah menjadi ${next === "active" ? "Active" : "Draft"}.`,
    });
  }

  function handleDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    const result = deleteProduct(deleteTarget.id);
    setDeleting(false);
    const deletedName = deleteTarget.name;
    setDeleteTarget(null);
    setNotice(
      result.ok
        ? { tone: "success", message: `Produk "${deletedName}" berhasil dihapus.` }
        : { tone: "error", message: result.error },
    );
  }

  if (!ready) return <AdminLoading />;

  return (
    <div>
      <AdminPageHeader
        eyebrow="Katalog"
        title="Manage Products"
        description="Atur produk, harga, kategori, status tampil, gambar utama, dan galeri preview."
        actions={
          <Link href="/admin/products/new" className="btn-primary">
            <Plus size={16} />
            Tambah Produk
          </Link>
        }
      />

      <div className="panel mb-5 p-3 sm:p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama produk atau kategori..."
              aria-label="Cari produk"
              className="input-base h-11 rounded-2xl pl-11 pr-10"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Hapus pencarian"
                className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/[0.07] text-white/50 transition hover:text-white"
              >
                <X size={13} />
              </button>
            ) : null}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative sm:w-[190px]">
              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                aria-label="Filter kategori"
                className="input-base h-11 cursor-pointer appearance-none rounded-2xl pr-9 text-[13px]"
              >
                <option value="all">Semua kategori</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40"
              />
            </div>

            <div
              className="flex shrink-0 items-center gap-1 rounded-2xl border border-white/10 bg-black/25 p-1"
              role="group"
              aria-label="Filter status"
            >
              {(
                [
                  { value: "all", label: "Semua", count: counts.all },
                  { value: "active", label: "Active", count: counts.active },
                  { value: "draft", label: "Draft", count: counts.draft },
                ] as Array<{ value: StatusFilter; label: string; count: number }>
              ).map((option) => {
                const active = statusFilter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setStatusFilter(option.value)}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 font-display text-[11px] font-semibold transition-all sm:flex-none",
                      active
                        ? "bg-brand text-white shadow-glow-sm"
                        : "text-white/50 hover:bg-white/[0.05] hover:text-white",
                    )}
                  >
                    {option.label}
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[9px]",
                        active ? "bg-black/20 text-white" : "bg-white/[0.07] text-white/50",
                      )}
                    >
                      {option.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-white/40">
        <p>
          Menampilkan <span className="font-semibold text-white/70">{filtered.length}</span> dari{" "}
          <span className="font-semibold text-white/70">{products.length}</span> produk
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

      {products.length === 0 ? (
        <div className="admin-card flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-brand/10 text-brand">
            <Plus size={24} />
          </span>
          <h2 className="mt-5 font-display text-xl font-semibold text-white">
            Belum ada produk
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/45">
            Tambahkan produk pertama lengkap dengan gambar utama dan galeri preview.
          </p>
          <Link href="/admin/products/new" className="btn-primary mt-6">
            <Plus size={16} />
            Tambah Produk
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="admin-card flex flex-col items-center px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-brand">
            <Search size={24} />
          </span>
          <h2 className="mt-5 font-display text-lg font-semibold text-white">
            Produk tidak ditemukan
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/45">
            Coba kata kunci lain atau reset filter untuk melihat semua produk.
          </p>
          <button type="button" onClick={resetFilters} className="btn-secondary mt-5">
            <RotateCcw size={14} />
            Reset filter
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="hidden grid-cols-[128px_minmax(0,2fr)_minmax(0,0.8fr)_128px_112px_88px] gap-4 px-4 pb-1 font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-white/30 lg:grid">
            <span>Product ID</span>
            <span>Product Name</span>
            <span>Category</span>
            <span>Price</span>
            <span>Status</span>
            <span className="text-right">Actions</span>
          </div>

          {filtered.map((product) => {
            const category = categoryById.get(product.categoryId);
            const active = product.status === "active";

            const statusButton = (
              <button
                type="button"
                onClick={() => toggleStatus(product)}
                title="Klik untuk mengubah status"
                aria-label={`Ubah status ${product.name} menjadi ${active ? "Draft" : "Active"}`}
                className={cn(
                  "inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 font-display text-[11px] font-semibold transition-all hover:brightness-110",
                  active
                    ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                    : "border-amber-400/25 bg-amber-400/10 text-amber-200",
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    active ? "bg-emerald-400" : "bg-amber-300",
                  )}
                />
                {active ? "Active" : "Draft"}
              </button>
            );

            const actions = (
              <div className="flex items-center justify-end gap-2">
                <Link
                  href={`/admin/products/${product.id}`}
                  aria-label={`Edit ${product.name}`}
                  title="Edit produk"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-white/55 transition hover:border-brand/40 hover:bg-brand hover:text-white"
                >
                  <Pencil size={14} />
                </Link>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(product)}
                  aria-label={`Hapus ${product.name}`}
                  title="Hapus produk"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-rose-400/15 bg-rose-500/[0.07] text-rose-200 transition hover:border-rose-400/40 hover:bg-rose-500/20"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            );

            return (
              <article key={product.id} className="admin-card p-3.5 sm:p-4 lg:px-4 lg:py-3">
                {/* Desktop */}
                <div className="hidden grid-cols-[128px_minmax(0,2fr)_minmax(0,0.8fr)_128px_112px_88px] items-center gap-4 lg:grid">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate font-mono text-[11px] font-semibold tracking-[0.06em] text-brand">
                      {product.productId}
                    </span>
                    <button
                      type="button"
                      onClick={() => void copyProductId(product)}
                      aria-label={`Salin ID produk ${product.productId}`}
                      title="Salin ID"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-white/50 transition hover:border-brand/40 hover:bg-brand hover:text-white"
                    >
                      {copiedId === product.id ? (
                        <Check size={12} className="text-emerald-300" />
                      ) : (
                        <Copy size={12} />
                      )}
                    </button>
                  </div>
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={product.mainImage}
                      alt=""
                      className="h-12 w-12 shrink-0 rounded-xl border border-white/[0.08] bg-[#0B0716] object-cover"
                    />
                    <div className="min-w-0">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="block truncate font-display text-[13px] font-semibold text-white transition hover:text-brand"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-0.5 truncate text-[11px] text-white/35">/{product.slug}</p>
                    </div>
                  </div>
                  <span className="truncate text-xs text-white/55">
                    {category?.name ?? "Tanpa kategori"}
                  </span>
                  <span className="truncate font-display text-[13px] font-semibold tabular-nums text-white">
                    {formatRupiah(product.price)}
                  </span>
                  <div>{statusButton}</div>
                  {actions}
                </div>

                {/* Mobile & tablet */}
                <div className="lg:hidden">
                  <div className="flex items-start gap-3">
                    <img
                      src={product.mainImage}
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-xl border border-white/[0.08] bg-[#0B0716] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="block font-display text-sm font-semibold leading-snug text-white"
                      >
                        <span className="line-clamp-2">{product.name}</span>
                      </Link>
                      <p className="mt-1 truncate text-[11px] text-white/35">/{product.slug}</p>
                      <button
                        type="button"
                        onClick={() => void copyProductId(product)}
                        aria-label={`Salin ID produk ${product.productId}`}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.06em] text-brand transition hover:border-brand/40"
                      >
                        {copiedId === product.id ? (
                          <>
                            <Check size={11} className="text-emerald-300" />
                            {product.productId} tersalin
                          </>
                        ) : (
                          <>
                            <Copy size={11} />
                            {product.productId}
                          </>
                        )}
                      </button>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                        <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[10px] text-white/55">
                          {category?.name ?? "Tanpa kategori"}
                        </span>
                        <span className="font-display text-sm font-semibold tabular-nums text-white">
                          {formatRupiah(product.price)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
                    {statusButton}
                    {actions}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {deleteTarget ? (
        <ConfirmDialog
          title="Hapus produk?"
          message={`Produk "${deleteTarget.name}" (${deleteTarget.productId}) beserta gambar utama dan galeri preview-nya akan dihapus dari toko. ID produk ini tidak akan dipakai lagi. Tindakan ini tidak dapat dibatalkan.`}
          confirmLabel={deleting ? "Menghapus..." : "Hapus Produk"}
          loading={deleting}
          onConfirm={handleDelete}
          onCancel={() => {
            if (!deleting) setDeleteTarget(null);
          }}
        />
      ) : null}

      <Toast notice={notice} onClose={() => setNotice(null)} />
    </div>
  );
}
