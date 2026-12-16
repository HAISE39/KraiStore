"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_SETTINGS, STORAGE_KEY, createSeedData } from "./seed";
import { hexToRgbString, slugify } from "./format";
import {
  formatProductId,
  isValidProductId,
  nextProductSequence,
} from "./product-id";
import type {
  Category,
  CategoryInput,
  Product,
  ProductInput,
  ProductStatus,
  StoreData,
  StoreSettings,
} from "./types";

type MutationResult<T> = { ok: true; data: T } | { ok: false; error: string };
type PushResult = { ok: true } | { ok: false; retryable: boolean };

const SAVE_DEBOUNCE_MS = 400;
// Jeda simpan ulang otomatis saat database atau jaringan gagal: 1, 2, 4, 8, lalu 15 detik.
const RETRY_DELAYS_MS = [1_000, 2_000, 4_000, 8_000, 15_000];

/** Error yang mungkin pulih dengan mencoba lagi (jaringan, server sibuk, gangguan sementara). */
function isRetryableStatus(status: number): boolean {
  return status === 408 || status === 429 || (status >= 500 && status !== 503);
}

interface StoreContextValue extends StoreData {
  ready: boolean;
  storageError: string | null;
  saveCategory: (input: CategoryInput, id?: string) => MutationResult<Category>;
  deleteCategory: (id: string) => MutationResult<null>;
  saveProduct: (input: ProductInput, id?: string) => MutationResult<Product>;
  deleteProduct: (id: string) => MutationResult<null>;
  setProductStatus: (id: string, status: ProductStatus) => void;
  updateSettings: (patch: Partial<StoreSettings>) => void;
  resetStore: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function uniqueSlug(base: string, existing: string[], fallback: string, ignore?: string): string {
  const cleanBase = slugify(base) || fallback;
  const taken = new Set(existing.filter((slug) => slug !== ignore));
  if (!taken.has(cleanBase)) return cleanBase;
  let suffix = 2;
  while (taken.has(`${cleanBase}-${suffix}`)) suffix += 1;
  return `${cleanBase}-${suffix}`;
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

function sameData(left: StoreData, right: StoreData): boolean {
  return stableStringify(left) === stableStringify(right);
}

/** Membaca data lama dari localStorage untuk dipindahkan ke database. */
function readLegacyData(): StoreData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoreData> | null;
    if (!parsed || !Array.isArray(parsed.categories) || !Array.isArray(parsed.products)) {
      return null;
    }
    const categories = parsed.categories.filter(
      (category): category is Category =>
        Boolean(category && typeof category.id === "string" && typeof category.name === "string"),
    );
    const rawProducts = parsed.products
      .filter(
        (product): product is Product =>
          Boolean(product && typeof product.id === "string" && typeof product.name === "string"),
      )
      .map((product) => ({
        ...product,
        previewImages: Array.isArray(product.previewImages) ? product.previewImages : [],
      }));

    // Migrasi dan pengamanan ID produk: data lama tanpa productId, ID ganda,
    // atau ID yang formatnya tidak valid mendapat ID baru dari nomor urut tersimpan.
    const sequenceStart = nextProductSequence(
      rawProducts,
      typeof parsed.nextProductSequence === "number" ? parsed.nextProductSequence : undefined,
    );
    let cursor = sequenceStart;
    const usedProductIds = new Set<string>();
    const products: Product[] = rawProducts.map((product) => {
      if (isValidProductId(product.productId) && !usedProductIds.has(product.productId)) {
        usedProductIds.add(product.productId);
        return product;
      }
      let assigned = formatProductId(cursor);
      while (usedProductIds.has(assigned)) {
        cursor += 1;
        assigned = formatProductId(cursor);
      }
      usedProductIds.add(assigned);
      cursor += 1;
      return { ...product, productId: assigned };
    });

    return {
      categories,
      products,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      nextProductSequence: Math.max(
        cursor,
        nextProductSequence(
          products,
          typeof parsed.nextProductSequence === "number" ? parsed.nextProductSequence : undefined,
        ),
      ),
    };
  } catch {
    return null;
  }
}

async function uploadLegacyImage(value: string): Promise<string | null> {
  if (!value.startsWith("data:")) return value;
  try {
    const blob = await (await fetch(value)).blob();
    const form = new FormData();
    form.append("file", blob, `migrasi-${Date.now()}.webp`);
    const response = await fetch("/api/admin/upload", { method: "POST", body: form });
    if (!response.ok) return null;
    const payload = (await response.json()) as { url?: unknown };
    return typeof payload.url === "string" ? payload.url : null;
  } catch {
    return null;
  }
}

async function migrateLegacyData(data: StoreData): Promise<StoreData | null> {
  const settings = { ...data.settings };
  if (settings.logoUrl.startsWith("data:")) {
    const url = await uploadLegacyImage(settings.logoUrl);
    if (!url) return null;
    settings.logoUrl = url;
  }

  const products: Product[] = [];
  for (const product of data.products) {
    const mainImage = await uploadLegacyImage(product.mainImage);
    if (!mainImage) return null;
    const previewImages: string[] = [];
    for (const image of product.previewImages) {
      const url = await uploadLegacyImage(image);
      if (!url) return null;
      previewImages.push(url);
    }
    products.push({ ...product, mainImage, previewImages });
  }

  return { ...data, settings, products };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<StoreData>(() => createSeedData());
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const dirtyRef = useRef(false);
  const dataRef = useRef(data);
  dataRef.current = data;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savingRef = useRef(false);
  const pendingRef = useRef(false);
  const retryCountRef = useRef(0);
  // Bila data awal gagal dimuat, simpan diblokir agar data lama di database tidak tertimpa.
  const blockedRef = useRef(false);
  const mountedRef = useRef(true);

  // Setiap perubahan ditandai agar dapat disimpan ke database.
  function commit(updater: (current: StoreData) => StoreData) {
    dirtyRef.current = true;
    setData(updater);
  }

  async function pushStoreData(next: StoreData): Promise<PushResult> {
    try {
      const response = await fetch("/api/admin/store", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (response.ok) {
        setStorageError(null);
        return { ok: true };
      }
      const payload = (await response.json().catch(() => null)) as {
        error?: unknown;
      } | null;
      setStorageError(
        response.status === 401
          ? "Sesi admin berakhir. Login ulang agar perubahan dapat disimpan."
          : typeof payload?.error === "string"
            ? payload.error
            : "Perubahan gagal disimpan ke server.",
      );
      return { ok: false, retryable: isRetryableStatus(response.status) };
    } catch {
      setStorageError("Perubahan gagal disimpan. Periksa koneksi internet Anda.");
      return { ok: false, retryable: true };
    }
  }

  function clearSaveTimer() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function scheduleSave(delay: number) {
    if (blockedRef.current) return;
    clearSaveTimer();
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      dirtyRef.current = false;
      void runSave();
    }, delay);
  }

  async function runSave() {
    if (blockedRef.current) return;
    if (savingRef.current) {
      // Ada perubahan baru saat penyimpanan berjalan; simpan lagi setelah selesai.
      pendingRef.current = true;
      return;
    }
    savingRef.current = true;
    const snapshot = dataRef.current;
    const result = await pushStoreData(snapshot);
    savingRef.current = false;
    if (!mountedRef.current) return;

    if (result.ok) {
      retryCountRef.current = 0;
      if (pendingRef.current) {
        pendingRef.current = false;
        scheduleSave(SAVE_DEBOUNCE_MS);
      }
      return;
    }

    pendingRef.current = false;
    if (!result.retryable) return;

    const delay = RETRY_DELAYS_MS[Math.min(retryCountRef.current, RETRY_DELAYS_MS.length - 1)];
    retryCountRef.current += 1;
    const seconds = Math.round(delay / 1000);
    setStorageError((current) =>
      current ? `${current} Mencoba simpan ulang otomatis dalam ${seconds} detik.` : current,
    );
    scheduleSave(delay);
  }

  useEffect(() => {
    let cancelled = false;

    async function load() {
      let server: StoreData | null = null;
      try {
        const response = await fetch("/api/store", { cache: "no-store" });
        if (response.ok) {
          server = (await response.json()) as StoreData;
        } else {
          blockedRef.current = true;
          const payload = (await response.json().catch(() => null)) as {
            error?: unknown;
          } | null;
          setStorageError(
            (typeof payload?.error === "string"
              ? payload.error
              : "Data toko tidak dapat dimuat dari server.") +
              " Muat ulang halaman untuk mencoba lagi.",
          );
        }
      } catch {
        blockedRef.current = true;
        setStorageError(
          "Data toko tidak dapat dimuat dari server. Periksa koneksi internet Anda lalu muat ulang halaman.",
        );
      }

      const seed = createSeedData();
      const legacy = readLegacyData();

      // Pindahkan data lama di browser ke database sekali saja.
      if (server && legacy && !sameData(legacy, seed) && sameData(server, seed)) {
        const migrated = await migrateLegacyData(legacy);
        if (migrated && (await pushStoreData(migrated)).ok) {
          server = migrated;
          try {
            window.localStorage.removeItem(STORAGE_KEY);
          } catch {
            // Abaikan: data sudah tersimpan di database.
          }
        }
      }

      if (cancelled) return;
      setData(server ?? seed);
      setReady(true);
    }

    void load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Hentikan timer simpan saat provider dilepas.
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearSaveTimer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Simpan perubahan ke database dengan jeda singkat agar tidak menulis berulang.
  useEffect(() => {
    if (!ready || !dirtyRef.current) return;
    scheduleSave(SAVE_DEBOUNCE_MS);
    return clearSaveTimer;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, ready]);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--brand-rgb",
      hexToRgbString(data.settings.themeColor),
    );
  }, [data.settings.themeColor]);

  const value = useMemo<StoreContextValue>(() => {
    const saveCategory = (input: CategoryInput, id?: string): MutationResult<Category> => {
      const name = input.name.trim();
      if (!name) return { ok: false, error: "Nama kategori wajib diisi." };

      if (id) {
        const existing = data.categories.find((category) => category.id === id);
        if (!existing) return { ok: false, error: "Kategori tidak ditemukan." };
        const updated: Category = {
          ...existing,
          name,
          description: input.description.trim(),
          icon: input.icon,
          iconImage: input.iconImage || undefined,
          slug: uniqueSlug(
            name,
            data.categories.map((category) => category.slug),
            "kategori",
            existing.slug,
          ),
        };
        commit((current) => ({
          ...current,
          categories: current.categories.map((category) =>
            category.id === id ? updated : category,
          ),
        }));
        return { ok: true, data: updated };
      }

      const created: Category = {
        id: makeId("cat"),
        name,
        slug: uniqueSlug(
          name,
          data.categories.map((category) => category.slug),
          "kategori",
        ),
        description: input.description.trim(),
        icon: input.icon,
        iconImage: input.iconImage || undefined,
        createdAt: Date.now(),
      };
      commit((current) => ({ ...current, categories: [...current.categories, created] }));
      return { ok: true, data: created };
    };

    const deleteCategory = (id: string): MutationResult<null> => {
      const category = data.categories.find((item) => item.id === id);
      if (!category) return { ok: false, error: "Kategori tidak ditemukan." };
      if (data.categories.length <= 1) {
        return { ok: false, error: "Minimal harus ada satu kategori di toko." };
      }
      const usedBy = data.products.filter((product) => product.categoryId === id).length;
      if (usedBy > 0) {
        return {
          ok: false,
          error: `Kategori masih dipakai oleh ${usedBy} produk. Pindahkan produk tersebut ke kategori lain terlebih dahulu.`,
        };
      }
      commit((current) => ({
        ...current,
        categories: current.categories.filter((item) => item.id !== id),
      }));
      return { ok: true, data: null };
    };

    const saveProduct = (input: ProductInput, id?: string): MutationResult<Product> => {
      const name = input.name.trim();
      if (!name) return { ok: false, error: "Nama produk wajib diisi." };
      const category = data.categories.find((item) => item.id === input.categoryId);
      if (!category) return { ok: false, error: "Pilih kategori produk yang valid." };
      if (!Number.isFinite(input.price) || input.price <= 0) {
        return { ok: false, error: "Harga produk harus lebih dari 0." };
      }
      if (!input.shortDescription.trim()) {
        return { ok: false, error: "Deskripsi singkat wajib diisi." };
      }
      if (!input.description.trim()) {
        return { ok: false, error: "Deskripsi lengkap wajib diisi." };
      }
      if (!input.mainImage) {
        return { ok: false, error: "Gambar utama produk wajib diunggah." };
      }
      if (input.previewImages.some((image) => image === input.mainImage)) {
        return {
          ok: false,
          error: "Gambar utama dan galeri preview harus memakai gambar yang berbeda.",
        };
      }

      const previewImages = input.previewImages.filter(Boolean);
      const base = {
        name,
        categoryId: input.categoryId,
        price: Math.round(input.price),
        shortDescription: input.shortDescription.trim(),
        description: input.description.trim(),
        mainImage: input.mainImage,
        previewImages,
        status: input.status,
      };

      if (id) {
        const existing = data.products.find((product) => product.id === id);
        if (!existing) return { ok: false, error: "Produk tidak ditemukan." };
        const updated: Product = {
          ...existing,
          ...base,
          slug: uniqueSlug(
            name,
            data.products.map((product) => product.slug),
            "produk",
            existing.slug,
          ),
          updatedAt: Date.now(),
        };
        commit((current) => ({
          ...current,
          products: current.products.map((product) =>
            product.id === id ? updated : product,
          ),
        }));
        return { ok: true, data: updated };
      }

      const timestamp = Date.now();
      // ID dibuat otomatis dari nomor urut. Nomor urut hanya naik, sehingga ID
      // produk yang sudah dihapus tidak pernah dipakai kembali.
      const sequence = nextProductSequence(data.products, data.nextProductSequence);
      const existingIds = new Set(data.products.map((product) => product.productId));
      let assignedSequence = sequence;
      while (existingIds.has(formatProductId(assignedSequence))) assignedSequence += 1;
      const created: Product = {
        id: makeId("prd"),
        productId: formatProductId(assignedSequence),
        ...base,
        slug: uniqueSlug(
          name,
          data.products.map((product) => product.slug),
          "produk",
        ),
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      commit((current) => ({
        ...current,
        products: [created, ...current.products],
        nextProductSequence: Math.max(current.nextProductSequence, assignedSequence + 1),
      }));
      return { ok: true, data: created };
    };

    const deleteProduct = (id: string): MutationResult<null> => {
      if (!data.products.some((product) => product.id === id)) {
        return { ok: false, error: "Produk tidak ditemukan." };
      }
      commit((current) => ({
        ...current,
        products: current.products.filter((product) => product.id !== id),
      }));
      return { ok: true, data: null };
    };

    const setProductStatus = (id: string, status: ProductStatus) => {
      commit((current) => ({
        ...current,
        products: current.products.map((product) =>
          product.id === id ? { ...product, status, updatedAt: Date.now() } : product,
        ),
      }));
    };

    const updateSettings = (patch: Partial<StoreSettings>) => {
      commit((current) => ({
        ...current,
        settings: { ...current.settings, ...patch },
      }));
    };

    const resetStore = () => {
      const fresh = createSeedData();
      commit(() => fresh);
    };

    return {
      ...data,
      ready,
      storageError,
      saveCategory,
      deleteCategory,
      saveProduct,
      deleteProduct,
      setProductStatus,
      updateSettings,
      resetStore,
    };
  }, [data, ready, storageError]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore harus dipakai di dalam StoreProvider.");
  return context;
}

export function findCategory(
  categories: Category[],
  categoryId: string,
): Category | undefined {
  return categories.find((category) => category.id === categoryId);
}
