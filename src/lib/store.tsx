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

function readStoredData(): StoreData {
  const seed = createSeedData();
  if (typeof window === "undefined") return seed;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw) as Partial<StoreData> | null;
    if (!parsed || !Array.isArray(parsed.categories) || !Array.isArray(parsed.products)) {
      return seed;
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
    return seed;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<StoreData>(() => createSeedData());
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const readyRef = useRef(false);

  useEffect(() => {
    setData(readStoredData());
    readyRef.current = true;
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setStorageError(null);
    } catch {
      setStorageError(
        "Penyimpanan browser penuh. Hapus beberapa gambar atau produk agar perubahan dapat disimpan.",
      );
    }
  }, [data, ready]);

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY || !readyRef.current) return;
      setData(readStoredData());
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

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
        setData((current) => ({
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
      setData((current) => ({ ...current, categories: [...current.categories, created] }));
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
      setData((current) => ({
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
        setData((current) => ({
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
      setData((current) => ({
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
      setData((current) => ({
        ...current,
        products: current.products.filter((product) => product.id !== id),
      }));
      return { ok: true, data: null };
    };

    const setProductStatus = (id: string, status: ProductStatus) => {
      setData((current) => ({
        ...current,
        products: current.products.map((product) =>
          product.id === id ? { ...product, status, updatedAt: Date.now() } : product,
        ),
      }));
    };

    const updateSettings = (patch: Partial<StoreSettings>) => {
      setData((current) => ({
        ...current,
        settings: { ...current.settings, ...patch },
      }));
    };

    const resetStore = () => {
      const fresh = createSeedData();
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Abaikan: penulisan state berikutnya akan mencoba menyimpan ulang.
      }
      setData(fresh);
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
