export const PRODUCT_ID_PREFIX = "KRS-";
export const PRODUCT_ID_PADDING = 4;

/** Membentuk ID produk dari nomor urut, mis. 1 -> "KRS-0001". */
export function formatProductId(sequence: number): string {
  const safe = Number.isFinite(sequence) && sequence > 0 ? Math.floor(sequence) : 1;
  return `${PRODUCT_ID_PREFIX}${String(safe).padStart(PRODUCT_ID_PADDING, "0")}`;
}

/** Mengambil nomor urut dari ID produk. Mengembalikan 0 bila format tidak valid. */
export function parseProductIdNumber(productId: string | undefined | null): number {
  if (!productId) return 0;
  const match = new RegExp(`^${PRODUCT_ID_PREFIX}(\\d+)$`).exec(productId.trim());
  if (!match) return 0;
  const value = Number.parseInt(match[1], 10);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function isValidProductId(productId: unknown): productId is string {
  return typeof productId === "string" && parseProductIdNumber(productId) > 0;
}

/**
 * Menentukan nomor urut berikutnya. Nilai tersimpan dan nomor tertinggi pada
 * produk yang masih ada sama-sama diperhitungkan, sehingga ID yang sudah
 * dihapus tidak pernah dipakai lagi.
 */
export function nextProductSequence(
  products: Array<{ productId?: string }>,
  storedNext?: number,
): number {
  const highest = products.reduce(
    (max, product) => Math.max(max, parseProductIdNumber(product.productId)),
    0,
  );
  const stored = Number.isFinite(storedNext) && (storedNext ?? 0) > 0 ? Math.floor(storedNext as number) : 1;
  return Math.max(stored, highest + 1, 1);
}
