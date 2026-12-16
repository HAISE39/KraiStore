"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  LoaderCircle,
  Save,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { AdminLoading } from "@/components/admin/AdminLoading";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ImagePicker } from "@/components/admin/ImagePicker";
import { Toast, type NoticeState } from "@/components/admin/Toast";
import { ProductCard } from "@/components/site/ProductCard";
import { cn, formatRupiah } from "@/lib/format";
import { fileToOptimizedDataUrl, uploadImageDataUrl } from "@/lib/images";
import { useStore } from "@/lib/store";
import type { Product, ProductStatus } from "@/lib/types";

const MAX_PREVIEWS = 8;

interface FormState {
  name: string;
  categoryId: string;
  priceText: string;
  shortDescription: string;
  description: string;
  mainImage: string;
  previewImages: string[];
  status: ProductStatus;
}

const EMPTY_FORM: FormState = {
  name: "",
  categoryId: "",
  priceText: "",
  shortDescription: "",
  description: "",
  mainImage: "",
  previewImages: [],
  status: "active",
};

interface ProductFormProps {
  productId?: string;
}

function FormSectionHeader({
  step,
  title,
  description,
}: {
  step: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-brand/25 bg-brand/10 font-display text-[11px] font-bold text-brand">
        {step}
      </span>
      <div className="min-w-0">
        <h2 className="font-display text-base font-semibold tracking-tight text-white">
          {title}
        </h2>
        {description ? (
          <p className="mt-1 text-xs leading-relaxed text-white/40">{description}</p>
        ) : null}
      </div>
    </div>
  );
}

export function ProductForm({ productId }: ProductFormProps) {
  const router = useRouter();
  const { products, categories, ready, saveProduct } = useStore();

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [initialized, setInitialized] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [galleryBusy, setGalleryBusy] = useState(false);
  const [galleryMessage, setGalleryMessage] = useState<{
    tone: "error" | "info";
    text: string;
  } | null>(null);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<NoticeState | null>(null);

  const initializedRef = useRef(false);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const editingProduct = productId
    ? products.find((product) => product.id === productId)
    : undefined;
  const productMissing = Boolean(productId) && ready && !editingProduct;

  // Reset inisialisasi ketika ID produk berubah (mis. navigasi edit -> edit).
  useEffect(() => {
    initializedRef.current = false;
    setInitialized(false);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormError(null);
    setGalleryMessage(null);
    setPreviewIndex(0);
  }, [productId]);

  // Isi form dari data tersimpan setelah store siap.
  useEffect(() => {
    if (!ready || initializedRef.current || productMissing) return;
    if (productId && editingProduct) {
      setForm({
        name: editingProduct.name,
        categoryId: editingProduct.categoryId,
        priceText: String(editingProduct.price),
        shortDescription: editingProduct.shortDescription,
        description: editingProduct.description,
        mainImage: editingProduct.mainImage,
        previewImages: [...editingProduct.previewImages],
        status: editingProduct.status,
      });
    } else if (!productId) {
      setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id ?? "" });
    } else {
      return;
    }
    initializedRef.current = true;
    setInitialized(true);
  }, [ready, productId, editingProduct, productMissing, categories]);

  const previewLength = form.previewImages.length;
  useEffect(() => {
    setPreviewIndex((current) => Math.min(current, Math.max(0, previewLength - 1)));
  }, [previewLength]);

  const previewImages = form.previewImages;
  const safePreviewIndex = Math.min(previewIndex, Math.max(0, previewImages.length - 1));
  const galleryCurrent = previewImages[safePreviewIndex];
  const priceNumber = Number(form.priceText || 0);

  const selectedCategory = useMemo(
    () => categories.find((category) => category.id === form.categoryId),
    [categories, form.categoryId],
  );

  const previewProduct: Product = useMemo(
    () => ({
      id: editingProduct?.id ?? "preview",
      productId: editingProduct?.productId ?? "KRS-XXXX",
      name: form.name.trim() || "Nama Produk Anda",
      slug: editingProduct?.slug ?? "preview",
      categoryId: form.categoryId,
      price: Number.isFinite(priceNumber) ? priceNumber : 0,
      shortDescription:
        form.shortDescription.trim() || "Deskripsi singkat produk akan tampil di sini.",
      description: form.description,
      mainImage: form.mainImage,
      previewImages: form.previewImages,
      status: form.status,
      createdAt: editingProduct?.createdAt ?? Date.now(),
      updatedAt: Date.now(),
    }),
    [editingProduct, form, priceNumber],
  );

  const checks = [
    { label: "Nama produk terisi", done: form.name.trim().length > 0 },
    {
      label: "Kategori dipilih",
      done: categories.some((category) => category.id === form.categoryId),
    },
    { label: "Harga lebih dari 0", done: priceNumber > 0 },
    {
      label: "Deskripsi singkat & lengkap terisi",
      done: form.shortDescription.trim().length > 0 && form.description.trim().length > 0,
    },
    { label: "Gambar utama siap", done: Boolean(form.mainImage) },
    {
      label: "Galeri preview ditambahkan",
      done: form.previewImages.length > 0,
      optional: true,
    },
  ];

  if (!ready) return <AdminLoading label="Menyiapkan form produk..." />;

  if (productMissing) {
    return (
      <div className="admin-card mx-auto flex max-w-lg flex-col items-center px-6 py-14 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-brand/10 text-brand">
          <TriangleAlert size={24} />
        </span>
        <h1 className="mt-5 font-display text-xl font-bold text-white">Produk tidak ditemukan</h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/45">
          Produk yang ingin diedit tidak ada di penyimpanan browser ini. Produk mungkin
          sudah dihapus atau data contoh telah direset.
        </p>
        <Link href="/admin/products" className="btn-primary mt-6">
          <ArrowLeft size={16} />
          Kembali ke Manage Products
        </Link>
      </div>
    );
  }

  if (!initialized) return <AdminLoading label="Menyiapkan form produk..." />;

  function clearError(key: string) {
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
    if (formError) setFormError(null);
  }

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    clearError(key);
  }

  function handleMainImageChange(value: string) {
    setForm((current) => {
      const nextPreviews = value
        ? current.previewImages.filter((image) => image !== value)
        : current.previewImages;
      if (nextPreviews.length !== current.previewImages.length) {
        setGalleryMessage({
          tone: "info",
          text: "Gambar yang sama dengan gambar utama dihapus dari galeri preview.",
        });
      }
      return { ...current, mainImage: value, previewImages: nextPreviews };
    });
    clearError("mainImage");
  }

  async function handleGalleryFiles(fileList: FileList | null) {
    const files = Array.from(fileList ?? []);
    if (files.length === 0 || galleryBusy) return;

    const remaining = MAX_PREVIEWS - form.previewImages.length;
    if (remaining <= 0) {
      setGalleryMessage({
        tone: "error",
        text: `Maksimal ${MAX_PREVIEWS} gambar preview per produk. Hapus salah satu gambar sebelum menambah yang baru.`,
      });
      if (galleryInputRef.current) galleryInputRef.current.value = "";
      return;
    }

    setGalleryBusy(true);
    setGalleryMessage(null);

    const selected = files.slice(0, remaining);
    const accepted: string[] = [];
    const rejected: string[] = [];

    if (files.length > remaining) {
      rejected.push(
        `${files.length - remaining} gambar dilewati karena batas ${MAX_PREVIEWS} gambar preview.`,
      );
    }

    for (const file of selected) {
      try {
        const dataUrl = await fileToOptimizedDataUrl(file, {
          maxDimension: 1400,
          maxLength: 650_000,
        });
        const url = await uploadImageDataUrl(dataUrl);
        if (form.mainImage && url === form.mainImage) {
          rejected.push(`${file.name}: sama dengan gambar utama.`);
          continue;
        }
        if (form.previewImages.includes(url) || accepted.includes(url)) {
          rejected.push(`${file.name}: gambar yang sama sudah ada di galeri.`);
          continue;
        }
        accepted.push(url);
      } catch (caught) {
        rejected.push(
          `${file.name}: ${caught instanceof Error ? caught.message : "gagal diproses."}`,
        );
      }
    }

    setGalleryBusy(false);
    if (galleryInputRef.current) galleryInputRef.current.value = "";

    if (accepted.length > 0) {
      setForm((current) => {
        const unique = accepted.filter(
          (image) => image !== current.mainImage && !current.previewImages.includes(image),
        );
        return { ...current, previewImages: [...current.previewImages, ...unique] };
      });
      setPreviewIndex(form.previewImages.length + accepted.length - 1);
    }

    if (rejected.length > 0) {
      setGalleryMessage({ tone: "error", text: rejected.join(" ") });
    } else if (accepted.length > 0) {
      setGalleryMessage({
        tone: "info",
        text: `${accepted.length} gambar preview ditambahkan. Urutan dan pratinjau dapat diatur sebelum disimpan.`,
      });
    }
  }

  function moveGallery(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= form.previewImages.length) return;
    setForm((current) => {
      const next = [...current.previewImages];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...current, previewImages: next };
    });
    setPreviewIndex((current) => {
      if (current === index) return target;
      if (current === target) return index;
      return current;
    });
  }

  function removeGallery(index: number) {
    setForm((current) => ({
      ...current,
      previewImages: current.previewImages.filter((_, itemIndex) => itemIndex !== index),
    }));
    setPreviewIndex((current) => (current > index ? current - 1 : current));
    setGalleryMessage(null);
  }

  function goToPreview(direction: -1 | 1) {
    if (previewImages.length <= 1) return;
    setPreviewIndex(
      (safePreviewIndex + direction + previewImages.length) % previewImages.length,
    );
  }

  function validate(): Record<string, string> {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Nama produk wajib diisi.";
    if (!categories.some((category) => category.id === form.categoryId)) {
      next.categoryId = "Pilih kategori produk.";
    }
    if (!form.priceText || priceNumber <= 0) {
      next.priceText = "Harga produk harus lebih dari 0.";
    }
    if (!form.shortDescription.trim()) {
      next.shortDescription = "Deskripsi singkat wajib diisi.";
    }
    if (!form.description.trim()) {
      next.description = "Deskripsi lengkap wajib diisi.";
    }
    if (!form.mainImage) {
      next.mainImage = "Gambar utama produk wajib diunggah.";
    }
    if (form.mainImage && form.previewImages.includes(form.mainImage)) {
      next.mainImage = "Gambar utama tidak boleh sama dengan gambar di galeri preview.";
    }
    return next;
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError("Periksa kembali isian yang ditandai sebelum menyimpan produk.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSaving(true);
    setFormError(null);
    const result = saveProduct(
      {
        name: form.name,
        categoryId: form.categoryId,
        price: priceNumber,
        shortDescription: form.shortDescription,
        description: form.description,
        mainImage: form.mainImage,
        previewImages: form.previewImages,
        status: form.status,
      },
      productId,
    );
    setSaving(false);

    if (!result.ok) {
      setFormError(result.error);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setNotice({
      tone: "success",
      message: productId
        ? `Produk "${result.data.name}" berhasil diperbarui.`
        : `Produk "${result.data.name}" berhasil ditambahkan.`,
    });
    router.push("/admin/products");
  }

  const inputClass = (key: string) => cn("input-base", errors[key] && "border-rose-400/50");

  return (
    <div>
      <AdminPageHeader
        eyebrow="Katalog / Produk"
        title={productId ? "Edit Produk" : "Tambah Produk"}
        description={
          productId
            ? "Perbarui informasi produk, gambar utama, galeri preview, dan status tampilnya."
            : "Lengkapi informasi produk. Pratinjau di sisi kanan mengikuti isian secara langsung."
        }
        actions={
          <Link href="/admin/products" className="btn-secondary">
            <ArrowLeft size={15} />
            Kembali
          </Link>
        }
      />

      <form onSubmit={handleSubmit} noValidate>
        {formError ? (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-400/25 bg-rose-500/[0.09] px-4 py-3.5 text-sm text-rose-100"
          >
            <TriangleAlert size={17} className="mt-0.5 shrink-0 text-rose-300" />
            <p className="leading-relaxed">{formError}</p>
          </div>
        ) : null}

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_310px] xl:items-start">
          <div className="space-y-5">
            {/* 01 — Informasi produk */}
            <section className="panel p-5 sm:p-6">
              <FormSectionHeader
                step="01"
                title="Informasi Produk"
                description="Data utama yang tampil di kartu katalog dan halaman detail."
              />

              {editingProduct ? (
                <div className="mb-5 flex flex-col gap-2 rounded-2xl border border-white/[0.08] bg-black/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                      Product ID
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold tracking-[0.08em] text-brand">
                      {editingProduct.productId}
                    </p>
                  </div>
                  <p className="text-[11px] leading-relaxed text-white/35">
                    ID permanen. Tidak dapat diubah dan tetap sama setelah produk diedit.
                  </p>
                </div>
              ) : (
                <div className="mb-5 rounded-2xl border border-white/[0.08] bg-black/20 px-4 py-3">
                  <p className="font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                    Product ID
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-white/45">
                    ID unik (format KRS-0001) dibuat otomatis saat produk disimpan.
                  </p>
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="product-name" className="field-label">
                    Nama Produk <span className="text-brand">*</span>
                  </label>
                  <input
                    id="product-name"
                    value={form.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    placeholder="Contoh: Obsidian Aetherblade"
                    className={inputClass("name")}
                    maxLength={80}
                  />
                  {errors.name ? (
                    <p className="mt-1.5 text-xs text-rose-300">{errors.name}</p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="product-category" className="field-label">
                    Kategori Produk <span className="text-brand">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="product-category"
                      value={form.categoryId}
                      onChange={(event) => updateField("categoryId", event.target.value)}
                      className={cn(inputClass("categoryId"), "cursor-pointer appearance-none pr-10")}
                    >
                      {categories.length === 0 ? (
                        <option value="">Belum ada kategori</option>
                      ) : null}
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-white/40"
                    />
                  </div>
                  {errors.categoryId ? (
                    <p className="mt-1.5 text-xs text-rose-300">{errors.categoryId}</p>
                  ) : null}
                  {categories.length === 0 ? (
                    <p className="mt-1.5 text-xs text-amber-200">
                      Belum ada kategori.{" "}
                      <Link href="/admin/categories" className="underline hover:text-white">
                        Tambah kategori terlebih dahulu.
                      </Link>
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="product-price" className="field-label">
                    Harga Produk <span className="text-brand">*</span>
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-white/35">
                      Rp
                    </span>
                    <input
                      id="product-price"
                      value={form.priceText ? Number(form.priceText).toLocaleString("id-ID") : ""}
                      onChange={(event) => {
                        const digits = event.target.value
                          .replace(/\D/g, "")
                          .replace(/^0+(?=\d)/, "")
                          .slice(0, 10);
                        updateField("priceText", digits);
                      }}
                      inputMode="numeric"
                      placeholder="0"
                      className={cn(inputClass("priceText"), "pl-10 tabular-nums")}
                    />
                  </div>
                  {errors.priceText ? (
                    <p className="mt-1.5 text-xs text-rose-300">{errors.priceText}</p>
                  ) : (
                    <p className="mt-1.5 text-[11px] text-white/30">
                      {priceNumber > 0
                        ? `Tampil sebagai ${formatRupiah(priceNumber)}`
                        : "Masukkan angka tanpa titik atau koma."}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="product-short" className="field-label">
                    Deskripsi Singkat <span className="text-brand">*</span>
                  </label>
                  <textarea
                    id="product-short"
                    value={form.shortDescription}
                    onChange={(event) => updateField("shortDescription", event.target.value)}
                    rows={2}
                    maxLength={160}
                    placeholder="Satu atau dua kalimat ringkas yang muncul di kartu produk."
                    className={cn(inputClass("shortDescription"), "resize-none")}
                  />
                  <div className="mt-1.5 flex justify-between gap-3 text-[11px] text-white/30">
                    <span>
                      {errors.shortDescription ? (
                        <span className="text-rose-300">{errors.shortDescription}</span>
                      ) : (
                        "Tampil di kartu katalog."
                      )}
                    </span>
                    <span className="shrink-0">{form.shortDescription.length}/160</span>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="product-description" className="field-label">
                    Deskripsi Lengkap <span className="text-brand">*</span>
                  </label>
                  <textarea
                    id="product-description"
                    value={form.description}
                    onChange={(event) => updateField("description", event.target.value)}
                    rows={9}
                    placeholder={
                      "Jelaskan detail item, isi paket, dan catatan penting.\n\nGunakan baris baru untuk paragraf. Awali baris dengan \"- \" untuk membuat daftar poin."
                    }
                    className={cn(inputClass("description"), "resize-y leading-relaxed")}
                  />
                  {errors.description ? (
                    <p className="mt-1.5 text-xs text-rose-300">{errors.description}</p>
                  ) : (
                    <p className="mt-1.5 text-[11px] leading-relaxed text-white/30">
                      Paragraf dipisahkan baris baru. Awali baris dengan &quot;- &quot;
                      untuk daftar poin; akhiri baris dengan &quot;:&quot; untuk sub-judul.
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <span className="field-label">Status Produk</span>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {(
                      [
                        {
                          value: "active" as ProductStatus,
                          title: "Active",
                          caption: "Tampil di katalog frontend",
                        },
                        {
                          value: "draft" as ProductStatus,
                          title: "Draft",
                          caption: "Disembunyikan dari pengunjung",
                        },
                      ]
                    ).map((option) => {
                      const active = form.status === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => updateField("status", option.value)}
                          aria-pressed={active}
                          className={cn(
                            "flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all",
                            active
                              ? "border-brand/50 bg-brand/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                              : "border-white/[0.08] bg-black/20 hover:border-white/20",
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition",
                              active
                                ? option.value === "active"
                                  ? "border-emerald-400 bg-emerald-400 text-[#06120c]"
                                  : "border-amber-300 bg-amber-300 text-[#1a1204]"
                                : "border-white/20",
                            )}
                          >
                            {active ? <CheckCircle2 size={12} /> : null}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-display text-sm font-semibold text-white">
                              {option.title}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-white/40">
                              {option.caption}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* 02 — Gambar utama */}
            <section className="panel p-5 sm:p-6">
              <FormSectionHeader
                step="02"
                title="Main Product Image"
                description="Satu gambar utama untuk sampul katalog dan slide pertama halaman detail. Terpisah dari galeri preview."
              />
              <div className="max-w-[440px]">
                <ImagePicker
                  value={form.mainImage}
                  onChange={handleMainImageChange}
                  aspect="video"
                  maxDimension={1400}
                  maxLength={650_000}
                  emptyTitle="Unggah gambar utama"
                  emptyHint="Gunakan gambar 4:3 agar tampil rapi di kartu katalog. PNG, JPG, atau WebP, maks. 8 MB."
                />
              </div>
              {errors.mainImage ? (
                <p className="mt-2 text-xs text-rose-300">{errors.mainImage}</p>
              ) : (
                <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-white/35">
                  <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-brand" />
                  Gambar dikompres otomatis di browser sebelum disimpan agar hemat ruang
                  penyimpanan.
                </p>
              )}
            </section>

            {/* 03 — Galeri preview */}
            <section className="panel p-5 sm:p-6">
              <FormSectionHeader
                step="03"
                title="Preview Gallery"
                description="Beberapa gambar berbeda untuk slider di halaman detail. Tambah, hapus, dan atur urutannya sebelum menyimpan."
              />

              <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0A0714]">
                {galleryCurrent ? (
                  <div className="relative aspect-[16/10] w-full sm:aspect-[16/9]">
                    <img
                      key={`${safePreviewIndex}-${galleryCurrent.slice(-20)}`}
                      src={galleryCurrent}
                      alt={`Preview ${safePreviewIndex + 1}`}
                      className="h-full w-full animate-fade-in object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" />
                    <span className="glass-bar absolute left-3 top-3 rounded-full px-3 py-1.5 font-display text-[10px] font-semibold uppercase tracking-[0.16em] text-white/80">
                      Pratinjau {String(safePreviewIndex + 1).padStart(2, "0")}
                    </span>
                    <span className="glass-bar absolute bottom-3 right-3 rounded-full px-3 py-1.5 font-display text-[11px] font-semibold tabular-nums text-white/85">
                      {safePreviewIndex + 1} / {previewImages.length}
                    </span>
                    {previewImages.length > 1 ? (
                      <>
                        <button
                          type="button"
                          onClick={() => goToPreview(-1)}
                          aria-label="Preview sebelumnya"
                          className="glass-bar absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-white transition hover:bg-brand"
                        >
                          <ChevronLeft size={17} />
                        </button>
                        <button
                          type="button"
                          onClick={() => goToPreview(1)}
                          aria-label="Preview berikutnya"
                          className="glass-bar absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-white transition hover:bg-brand"
                        >
                          <ChevronRight size={17} />
                        </button>
                      </>
                    ) : null}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    disabled={galleryBusy}
                    className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-2.5 px-5 text-center transition hover:bg-white/[0.02]"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-brand/10 text-brand">
                      {galleryBusy ? (
                        <LoaderCircle size={20} className="animate-spin" />
                      ) : (
                        <ImagePlus size={20} />
                      )}
                    </span>
                    <span className="font-display text-sm font-semibold text-white">
                      {galleryBusy ? "Memproses gambar..." : "Belum ada gambar preview"}
                    </span>
                    <span className="max-w-xs text-[11px] leading-relaxed text-white/40">
                      Tambahkan beberapa gambar agar pengunjung dapat melihat item dari
                      sudut berbeda.
                    </span>
                  </button>
                )}
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-display text-xs font-semibold text-white/70">
                    {previewImages.length} / {MAX_PREVIEWS} gambar preview
                  </p>
                  <p className="mt-0.5 text-[11px] text-white/35">
                    Gambar baru langsung masuk ke antrean dan belum tersimpan permanen.
                  </p>
                </div>
                <label
                  className={cn(
                    "btn-secondary shrink-0 cursor-pointer self-start px-4 py-2.5 text-xs sm:self-auto",
                    (galleryBusy || previewImages.length >= MAX_PREVIEWS) &&
                      "pointer-events-none opacity-50",
                  )}
                >
                  {galleryBusy ? (
                    <LoaderCircle size={14} className="animate-spin" />
                  ) : (
                    <ImagePlus size={14} />
                  )}
                  {galleryBusy ? "Memproses..." : "Tambah Gambar Preview"}
                  <input
                    ref={galleryInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    multiple
                    className="hidden"
                    onChange={(event) => void handleGalleryFiles(event.target.files)}
                  />
                </label>
              </div>

              <div
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  void handleGalleryFiles(event.dataTransfer.files);
                }}
                className="mt-2 rounded-xl border border-dashed border-white/[0.07] px-3 py-2 text-center text-[10px] text-white/25"
              >
                Atau seret dan lepaskan file gambar ke area ini
              </div>

              {galleryMessage ? (
                <p
                  role="status"
                  className={cn(
                    "mt-3 rounded-2xl border px-4 py-3 text-xs leading-relaxed",
                    galleryMessage.tone === "error"
                      ? "border-rose-400/25 bg-rose-500/[0.08] text-rose-100"
                      : "border-brand/25 bg-brand/[0.08] text-white/70",
                  )}
                >
                  {galleryMessage.text}
                </p>
              ) : null}

              {previewImages.length > 0 ? (
                <div className="mt-5">
                  <p className="mb-2.5 font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                    Urutan Galeri · gunakan panah untuk mengubah urutan
                  </p>
                  <div className="grid gap-2.5 lg:grid-cols-2">
                    {previewImages.map((image, index) => (
                      <div
                        key={`${index}-${image.length}-${image.slice(-18)}`}
                        className={cn(
                          "admin-card flex items-center gap-3 p-2.5",
                          index === safePreviewIndex && "border-brand/35 bg-brand/[0.05]",
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => setPreviewIndex(index)}
                          aria-label={`Tampilkan preview ${index + 1} di pratinjau`}
                          className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-white/[0.08]"
                        >
                          <img src={image} alt="" className="h-full w-full object-cover" />
                        </button>
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-xs font-semibold text-white">
                            Preview {String(index + 1).padStart(2, "0")}
                          </p>
                          <p className="mt-0.5 text-[10px] text-white/35">
                            {index === safePreviewIndex
                              ? "Sedang tampil di pratinjau"
                              : index === 0
                                ? "Tampil pertama di galeri"
                                : "Gambar galeri"}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveGallery(index, -1)}
                            disabled={index === 0}
                            aria-label={`Geser preview ${index + 1} ke kiri`}
                            title="Geser ke kiri"
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-white/60 transition hover:border-brand/40 hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:opacity-25"
                          >
                            <ChevronLeft size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveGallery(index, 1)}
                            disabled={index === previewImages.length - 1}
                            aria-label={`Geser preview ${index + 1} ke kanan`}
                            title="Geser ke kanan"
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-white/60 transition hover:border-brand/40 hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:opacity-25"
                          >
                            <ChevronRight size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeGallery(index)}
                            aria-label={`Hapus preview ${index + 1}`}
                            title="Hapus gambar"
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-rose-400/15 bg-rose-500/[0.07] text-rose-200 transition hover:border-rose-400/40 hover:bg-rose-500/20"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </section>
          </div>

          {/* Pratinjau langsung */}
          <aside className="space-y-4 xl:sticky xl:top-6">
            <section className="panel p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-semibold tracking-tight text-white">
                  Pratinjau Produk Langsung
                </h2>
                <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-white/35">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />
                  Live
                </span>
              </div>
              <ProductCard product={previewProduct} category={selectedCategory} preview />
              <p className="mt-3 text-center text-[10px] leading-relaxed text-white/30">
                Pratinjau mengikuti isian. Produk belum berubah sampai Anda menekan
                Simpan Produk.
              </p>
            </section>

            <section className="admin-card p-4">
              <h2 className="font-display text-sm font-semibold tracking-tight text-white">
                Kelengkapan Produk
              </h2>
              <ul className="mt-3.5 space-y-2.5">
                {checks.map((check) => (
                  <li key={check.label} className="flex items-start gap-2.5 text-xs">
                    <span
                      className={cn(
                        "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                        check.done
                          ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-300"
                          : "border-white/15",
                      )}
                    >
                      {check.done ? <CheckCircle2 size={10} /> : null}
                    </span>
                    <span className={check.done ? "text-white/70" : "text-white/40"}>
                      {check.label}
                      {check.optional ? (
                        <span className="text-white/25"> (opsional)</span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>

        <div className="glass-bar sticky bottom-3 z-20 mt-5 flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row sm:items-center sm:justify-between sm:pl-5">
          <p className="text-xs text-white/40">
            <span className="font-semibold text-white/70">
              {productId ? "Mode edit produk" : "Produk baru"}
            </span>{" "}
            · Perubahan disimpan di browser ini.
          </p>
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
            <Link href="/admin/products" className="btn-secondary px-5 py-2.5 text-xs">
              Batal
            </Link>
            <button type="submit" disabled={saving} className="btn-primary px-5 py-2.5 text-xs">
              {saving ? (
                <LoaderCircle size={15} className="animate-spin" />
              ) : (
                <Save size={15} />
              )}
              {saving ? "Menyimpan..." : "Simpan Produk"}
            </button>
          </div>
        </div>
      </form>

      <Toast notice={notice} onClose={() => setNotice(null)} />
    </div>
  );
}
