export interface RedeemCode {
  id: string;
  code: string;
  productId: string | null;
  productName: string;
  downloadUrl: string;
  maxClaims: number;
  claimCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface RedeemPurchase {
  id: string;
  purchaseId: string;
  receiptNo: string;
  code: string;
  productId: string | null;
  productName: string;
  userId: string;
  downloadUrl: string;
  createdAt: number;
}

export interface RedeemBuyer {
  userId: string;
  purchases: number;
  products: string[];
  lastPurchaseAt: number;
}

export interface RedeemAdminData {
  codes: RedeemCode[];
  purchases: RedeemPurchase[];
  buyers: RedeemBuyer[];
}

export interface RedeemInput {
  code: string;
  productId: string;
  downloadUrl: string;
  maxClaims: number;
}

export const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const MAX_CLAIMS_LIMIT = 100_000;

export function normalizeRedeemCode(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}

export function isValidRedeemCode(value: string): boolean {
  return /^[A-Z0-9][A-Z0-9-]{3,31}$/.test(value);
}

export function generateRedeemCode(): string {
  const pick = () =>
    Array.from(
      { length: 4 },
      () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)],
    ).join("");
  return `KRAI-${pick()}-${pick()}`;
}

export function normalizeDownloadUrl(value: string): string {
  return value.trim();
}

// Link Dropbox www.dropbox.com membuka halaman Dropbox yang memicu aplikasi Dropbox di HP.
// Host dl.dropboxusercontent.com langsung mengirim file dengan header unduhan.
export function toDirectDownloadUrl(value: string): string {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return value;
    const host = url.hostname.toLowerCase();
    const isDropbox =
      host === "dropbox.com" || host === "www.dropbox.com" || host === "m.dropbox.com";
    if (!isDropbox) return value;
    if (!/^\/(scl\/fi|s)\//.test(url.pathname)) return value;
    url.hostname = "dl.dropboxusercontent.com";
    url.searchParams.set("dl", "1");
    url.searchParams.delete("raw");
    return url.toString();
  } catch {
    return value;
  }
}

export function isValidDownloadUrl(value: string): boolean {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function normalizeUserId(value: string): string {
  return value.trim();
}
