import "server-only";

import { DEFAULT_SETTINGS, createSeedData } from "./seed";
import { getSupabase } from "./supabase";
import { isValidProductId, parseProductIdNumber } from "./product-id";
import type {
  Category,
  CategoryIconKey,
  Product,
  ProductStatus,
  StoreData,
  StoreSettings,
} from "./types";

const ICON_KEYS: CategoryIconKey[] = [
  "gamepad",
  "account",
  "coins",
  "sword",
  "package",
  "gem",
  "shield",
  "crown",
  "sparkles",
  "key",
  "trophy",
  "star",
];

const MAX_IMAGE_LENGTH = 2_500_000;

function readText(value: unknown, max = 20_000): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function readImage(value: unknown): string {
  return readText(value, MAX_IMAGE_LENGTH).trim();
}

function readEpoch(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.round(parsed) : Date.now();
}

function readSlug(value: unknown, fallback: string): string {
  const slug = readText(value, 200).trim();
  return slug || fallback;
}

/**
 * Memeriksa dan merapikan data yang dikirim admin sebelum ditulis ke database.
 * Data yang tidak lolos pemeriksaan ditolak, bukan disimpan sebagian.
 */
export function parseStoreData(input: unknown): StoreData {
  if (!input || typeof input !== "object") {
    throw new Error("Data toko tidak valid.");
  }
  const raw = input as Record<string, unknown>;
  if (!Array.isArray(raw.categories) || !Array.isArray(raw.products)) {
    throw new Error("Data kategori atau produk tidak valid.");
  }
  if (raw.categories.length === 0) {
    throw new Error("Minimal harus ada satu kategori di toko.");
  }
  if (raw.categories.length > 100) {
    throw new Error("Jumlah kategori terlalu banyak.");
  }
  if (raw.products.length > 1000) {
    throw new Error("Jumlah produk terlalu banyak.");
  }

  const categoryIds = new Set<string>();
  const categories: Category[] = raw.categories.map((entry, index) => {
    const row = (entry ?? {}) as Record<string, unknown>;
    const id = readText(row.id, 120).trim();
    const name = readText(row.name, 120).trim();
    if (!id || !name) {
      throw new Error(`Kategori ke-${index + 1} tidak lengkap.`);
    }
    if (categoryIds.has(id)) {
      throw new Error("Ada ID kategori yang ganda.");
    }
    categoryIds.add(id);
    const icon = ICON_KEYS.includes(row.icon as CategoryIconKey)
      ? (row.icon as CategoryIconKey)
      : "package";
    return {
      id,
      name,
      slug: readSlug(row.slug, `kategori-${index + 1}`),
      description: readText(row.description).trim(),
      icon,
      iconImage: readImage(row.iconImage) || undefined,
      createdAt: readEpoch(row.createdAt),
    };
  });

  const internalIds = new Set<string>();
  const displayIds = new Set<string>();
  const products: Product[] = raw.products.map((entry, index) => {
    const row = (entry ?? {}) as Record<string, unknown>;
    const id = readText(row.id, 120).trim();
    const productId = readText(row.productId, 20).trim();
    const name = readText(row.name, 200).trim();
    if (!id || !name) {
      throw new Error(`Produk ke-${index + 1} tidak lengkap.`);
    }
    if (internalIds.has(id)) {
      throw new Error("Ada ID produk internal yang ganda.");
    }
    internalIds.add(id);
    if (!isValidProductId(productId)) {
      throw new Error(`Product ID untuk "${name}" tidak valid.`);
    }
    if (displayIds.has(productId)) {
      throw new Error(`Product ID ${productId} dipakai lebih dari satu produk.`);
    }
    displayIds.add(productId);
    const categoryId = readText(row.categoryId, 120).trim();
    if (!categoryIds.has(categoryId)) {
      throw new Error(`Kategori untuk produk "${name}" tidak ditemukan.`);
    }
    const price = Math.round(Number(row.price));
    if (!Number.isFinite(price) || price <= 0) {
      throw new Error(`Harga produk "${name}" harus lebih dari 0.`);
    }
    const mainImage = readImage(row.mainImage);
    if (!mainImage) {
      throw new Error(`Gambar utama produk "${name}" wajib diisi.`);
    }
    const status: ProductStatus = row.status === "draft" ? "draft" : "active";
    const previewImages = Array.isArray(row.previewImages)
      ? row.previewImages
          .map((image) => readImage(image))
          .filter(Boolean)
          .slice(0, 10)
      : [];

    return {
      id,
      productId,
      name,
      slug: readSlug(row.slug, `produk-${index + 1}`),
      categoryId,
      price,
      shortDescription: readText(row.shortDescription, 500).trim(),
      description: readText(row.description, 20_000).trim(),
      mainImage,
      previewImages,
      status,
      createdAt: readEpoch(row.createdAt),
      updatedAt: readEpoch(row.updatedAt),
    };
  });

  const rawSettings = (raw.settings ?? {}) as Record<string, unknown>;
  const themeColor = readText(rawSettings.themeColor, 7).trim();
  const settings: StoreSettings = {
    storeName: readText(rawSettings.storeName, 120).trim() || DEFAULT_SETTINGS.storeName,
    description: readText(rawSettings.description).trim() || DEFAULT_SETTINGS.description,
    logoUrl: readImage(rawSettings.logoUrl),
    heroDescription:
      readText(rawSettings.heroDescription).trim() || DEFAULT_SETTINGS.heroDescription,
    themeColor: /^#[0-9a-fA-F]{6}$/.test(themeColor)
      ? themeColor
      : DEFAULT_SETTINGS.themeColor,
  };

  const highestSequence = products.reduce((highest, product) => {
    const parsed = parseProductIdNumber(product.productId);
    return parsed && parsed > highest ? parsed : highest;
  }, 0);
  const nextProductSequence = Math.max(
    Math.round(Number(raw.nextProductSequence)) || 1,
    highestSequence + 1,
  );

  return { categories, products, settings, nextProductSequence };
}

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  icon_image: string | null;
  created_at: number | string;
}

interface ProductRow {
  id: string;
  product_id: string;
  name: string;
  slug: string;
  category_id: string;
  price: number | string;
  short_description: string | null;
  description: string | null;
  main_image: string;
  preview_images: unknown;
  status: string | null;
  created_at: number | string;
  updated_at: number | string;
}

interface SettingsRow {
  store_name: string | null;
  description: string | null;
  logo_url: string | null;
  hero_description: string | null;
  theme_color: string | null;
}

export async function readStoreData(): Promise<StoreData> {
  const supabase = getSupabase();
  const [categoryResult, productResult, settingsResult, metaResult] = await Promise.all([
    supabase.from("categories").select("*").order("position", { ascending: true }),
    supabase.from("products").select("*").order("position", { ascending: true }),
    supabase.from("store_settings").select("*").eq("id", 1).maybeSingle(),
    supabase.from("store_meta").select("*").eq("id", "main").maybeSingle(),
  ]);

  const failure =
    categoryResult.error ?? productResult.error ?? settingsResult.error ?? metaResult.error;
  if (failure) {
    throw new Error(failure.message);
  }

  const categoryRows = (categoryResult.data ?? []) as CategoryRow[];
  const productRows = (productResult.data ?? []) as ProductRow[];
  const settingsRow = (settingsResult.data ?? null) as SettingsRow | null;

  // Database baru dan kosong: tampilkan data contoh bawaan.
  if (!settingsRow && categoryRows.length === 0 && productRows.length === 0) {
    return createSeedData();
  }

  const categories: Category[] = categoryRows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description ?? "",
    icon: ICON_KEYS.includes(row.icon as CategoryIconKey)
      ? (row.icon as CategoryIconKey)
      : "package",
    iconImage: row.icon_image ?? undefined,
    createdAt: Number(row.created_at) || 0,
  }));

  const products: Product[] = productRows.map((row) => ({
    id: row.id,
    productId: row.product_id,
    name: row.name,
    slug: row.slug,
    categoryId: row.category_id,
    price: Number(row.price) || 0,
    shortDescription: row.short_description ?? "",
    description: row.description ?? "",
    mainImage: row.main_image,
    previewImages: Array.isArray(row.preview_images)
      ? (row.preview_images as unknown[]).map((image) => String(image)).filter(Boolean)
      : [],
    status: row.status === "draft" ? "draft" : "active",
    createdAt: Number(row.created_at) || 0,
    updatedAt: Number(row.updated_at) || 0,
  }));

  const settings: StoreSettings = settingsRow
    ? {
        storeName: settingsRow.store_name || DEFAULT_SETTINGS.storeName,
        description: settingsRow.description || DEFAULT_SETTINGS.description,
        logoUrl: settingsRow.logo_url || "",
        heroDescription:
          settingsRow.hero_description || DEFAULT_SETTINGS.heroDescription,
        themeColor: settingsRow.theme_color || DEFAULT_SETTINGS.themeColor,
      }
    : { ...DEFAULT_SETTINGS };

  const storedSequence = Number(metaResult.data?.next_product_sequence);
  const nextProductSequence = Number.isFinite(storedSequence)
    ? Math.max(1, Math.round(storedSequence))
    : createSeedData().nextProductSequence;

  return { categories, products, settings, nextProductSequence };
}

export async function writeStoreData(data: StoreData): Promise<void> {
  const supabase = getSupabase();

  const categoryRows = data.categories.map((category, index) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    icon: category.icon,
    icon_image: category.iconImage ?? null,
    created_at: category.createdAt,
    position: index,
  }));
  const productRows = data.products.map((product, index) => ({
    id: product.id,
    product_id: product.productId,
    name: product.name,
    slug: product.slug,
    category_id: product.categoryId,
    price: product.price,
    short_description: product.shortDescription,
    description: product.description,
    main_image: product.mainImage,
    preview_images: product.previewImages,
    status: product.status,
    created_at: product.createdAt,
    updated_at: product.updatedAt,
    position: index,
  }));

  const categoryResult = await supabase.from("categories").upsert(categoryRows);
  if (categoryResult.error) throw new Error(categoryResult.error.message);

  const productResult = await supabase.from("products").upsert(productRows);
  if (productResult.error) throw new Error(productResult.error.message);

  // Hapus baris yang sudah tidak ada di data toko.
  const existingProducts = await supabase.from("products").select("id");
  if (existingProducts.error) throw new Error(existingProducts.error.message);
  const keepProductIds = new Set(productRows.map((row) => row.id));
  const removedProductIds = ((existingProducts.data ?? []) as { id: string }[])
    .map((row) => row.id)
    .filter((id) => !keepProductIds.has(id));
  if (removedProductIds.length > 0) {
    const removed = await supabase.from("products").delete().in("id", removedProductIds);
    if (removed.error) throw new Error(removed.error.message);
  }

  const existingCategories = await supabase.from("categories").select("id");
  if (existingCategories.error) throw new Error(existingCategories.error.message);
  const keepCategoryIds = new Set(categoryRows.map((row) => row.id));
  const removedCategoryIds = ((existingCategories.data ?? []) as { id: string }[])
    .map((row) => row.id)
    .filter((id) => !keepCategoryIds.has(id));
  if (removedCategoryIds.length > 0) {
    const removed = await supabase
      .from("categories")
      .delete()
      .in("id", removedCategoryIds);
    if (removed.error) throw new Error(removed.error.message);
  }

  const settingsResult = await supabase.from("store_settings").upsert({
    id: 1,
    store_name: data.settings.storeName,
    description: data.settings.description,
    logo_url: data.settings.logoUrl,
    hero_description: data.settings.heroDescription,
    theme_color: data.settings.themeColor,
    updated_at: Date.now(),
  });
  if (settingsResult.error) throw new Error(settingsResult.error.message);

  const metaResult = await supabase.from("store_meta").upsert({
    id: "main",
    next_product_sequence: data.nextProductSequence,
    updated_at: Date.now(),
  });
  if (metaResult.error) throw new Error(metaResult.error.message);
}
