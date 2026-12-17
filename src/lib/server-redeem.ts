import "server-only";

import { randomUUID } from "crypto";
import { getSupabase } from "./supabase";
import {
  MAX_CLAIMS_LIMIT,
  generateRedeemCode,
  isValidDownloadUrl,
  isValidRedeemCode,
  normalizeDownloadUrl,
  normalizeRedeemCode,
  normalizeUserId,
  toDirectDownloadUrl,
  type RedeemAdminData,
  type RedeemBuyer,
  type RedeemCode,
  type RedeemInput,
  type RedeemPurchase,
} from "./redeem";

const SETUP_HINT =
  "Tabel redeem belum ada di Supabase. Jalankan ulang file supabase/schema.sql di Supabase SQL Editor.";

function isMissingRelation(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST202" || error.code === "PGRST205") {
    return true;
  }
  const message = error.message ?? "";
  return /relation .* does not exist|could not find the (table|function)/i.test(message);
}

function dbError(error: { code?: string; message?: string }): Error {
  if (isMissingRelation(error)) return new Error(SETUP_HINT);
  return new Error(error.message || "Terjadi kesalahan pada database.");
}

interface CodeRow {
  id: string;
  code: string;
  product_id: string | null;
  product_name: string | null;
  download_url: string;
  max_claims: number | string;
  claim_count: number | string;
  created_at: number | string;
  updated_at: number | string;
}

interface ClaimRow {
  id: string;
  purchase_id: string;
  receipt_no: string;
  code: string;
  product_id: string | null;
  product_name: string | null;
  user_id: string;
  download_url: string;
  created_at: number | string;
}

function mapCode(row: CodeRow): RedeemCode {
  return {
    id: row.id,
    code: row.code,
    productId: row.product_id,
    productName: row.product_name ?? "",
    downloadUrl: toDirectDownloadUrl(row.download_url),
    maxClaims: Number(row.max_claims) || 0,
    claimCount: Number(row.claim_count) || 0,
    createdAt: Number(row.created_at) || 0,
    updatedAt: Number(row.updated_at) || 0,
  };
}

function mapClaim(row: ClaimRow): RedeemPurchase {
  return {
    id: row.id,
    purchaseId: row.purchase_id,
    receiptNo: row.receipt_no,
    code: row.code,
    productId: row.product_id,
    productName: row.product_name ?? "",
    userId: row.user_id,
    downloadUrl: toDirectDownloadUrl(row.download_url),
    createdAt: Number(row.created_at) || 0,
  };
}

function buildBuyers(purchases: RedeemPurchase[]): RedeemBuyer[] {
  const map = new Map<string, { purchases: number; products: Set<string>; last: number }>();
  for (const purchase of purchases) {
    const entry = map.get(purchase.userId) ?? {
      purchases: 0,
      products: new Set<string>(),
      last: 0,
    };
    entry.purchases += 1;
    if (purchase.productName) entry.products.add(purchase.productName);
    entry.last = Math.max(entry.last, purchase.createdAt);
    map.set(purchase.userId, entry);
  }
  return [...map.entries()]
    .map(([userId, entry]) => ({
      userId,
      purchases: entry.purchases,
      products: [...entry.products],
      lastPurchaseAt: entry.last,
    }))
    .sort((a, b) => b.purchases - a.purchases || b.lastPurchaseAt - a.lastPurchaseAt);
}

export async function readRedeemAdminData(): Promise<RedeemAdminData> {
  const supabase = getSupabase();
  const [codeResult, claimResult] = await Promise.all([
    supabase.from("redeem_codes").select("*").order("created_at", { ascending: false }),
    supabase.from("redeem_claims").select("*").order("created_at", { ascending: false }).limit(5000),
  ]);

  const failure = codeResult.error ?? claimResult.error;
  if (failure) throw dbError(failure);

  const codes = ((codeResult.data ?? []) as CodeRow[]).map(mapCode);
  const purchases = ((claimResult.data ?? []) as ClaimRow[]).map(mapClaim);
  return { codes, purchases, buyers: buildBuyers(purchases) };
}

interface ParsedInput {
  code: string;
  productId: string;
  downloadUrl: string;
  maxClaims: number;
}

function parseInput(input: unknown): ParsedInput {
  const raw = (input ?? {}) as Record<string, unknown>;
  const code = normalizeRedeemCode(typeof raw.code === "string" ? raw.code : "");
  const productId = typeof raw.productId === "string" ? raw.productId.trim() : "";
  const downloadUrl = normalizeDownloadUrl(
    typeof raw.downloadUrl === "string" ? raw.downloadUrl : "",
  );
  const maxClaims = Math.round(Number(raw.maxClaims));

  if (!code) throw new Error("Kode redeem wajib diisi.");
  if (!isValidRedeemCode(code)) {
    throw new Error(
      "Kode redeem harus 4-32 karakter dan hanya boleh berisi huruf, angka, dan tanda minus.",
    );
  }
  if (!productId) throw new Error("Pilih produk yang akan di-redeem.");
  if (!isValidDownloadUrl(downloadUrl)) {
    throw new Error("Link unduhan harus berupa URL yang valid dan diawali http:// atau https://.");
  }
  if (downloadUrl.length > 2000) throw new Error("Link unduhan terlalu panjang.");
  if (!Number.isFinite(maxClaims) || maxClaims < 1 || maxClaims > MAX_CLAIMS_LIMIT) {
    throw new Error(`Batas klaim harus antara 1 dan ${MAX_CLAIMS_LIMIT}.`);
  }
  return { code, productId, downloadUrl, maxClaims };
}

async function lookupProductName(productId: string): Promise<string> {
  const supabase = getSupabase();
  const result = await supabase
    .from("products")
    .select("name")
    .eq("id", productId)
    .maybeSingle();
  if (result.error) throw dbError(result.error);
  if (!result.data) throw new Error("Produk yang dipilih tidak ditemukan di database.");
  return String((result.data as { name: string }).name);
}

function isUniqueViolation(error: { code?: string; message?: string }): boolean {
  return error.code === "23505" || /duplicate key/i.test(error.message ?? "");
}

export async function createRedeemCode(input: unknown): Promise<RedeemCode> {
  const parsed = parseInput(input);
  const supabase = getSupabase();
  const productName = await lookupProductName(parsed.productId);
  const now = Date.now();

  // Tanpa kode dari admin: buat kode acak yang belum terpakai.
  const explicitCode = typeof (input as { code?: unknown })?.code === "string" &&
    normalizeRedeemCode((input as { code: string }).code).length > 0;

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const code = explicitCode ? parsed.code : generateRedeemCode();
    const row = {
      id: `rdm-${randomUUID()}`,
      code,
      product_id: parsed.productId,
      product_name: productName,
      download_url: parsed.downloadUrl,
      max_claims: parsed.maxClaims,
      claim_count: 0,
      created_at: now,
      updated_at: now,
    };
    const result = await supabase.from("redeem_codes").insert(row).select("*").single();
    if (!result.error) return mapCode(result.data as CodeRow);
    if (isUniqueViolation(result.error)) {
      if (explicitCode) throw new Error(`Kode redeem "${code}" sudah dipakai. Gunakan kode lain.`);
      continue;
    }
    throw dbError(result.error);
  }
  throw new Error("Gagal membuat kode acak yang unik. Coba lagi.");
}

export async function updateRedeemCode(id: string, input: unknown): Promise<RedeemCode> {
  if (!id) throw new Error("ID kode redeem tidak valid.");
  const parsed = parseInput(input);
  const supabase = getSupabase();

  const existingResult = await supabase
    .from("redeem_codes")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (existingResult.error) throw dbError(existingResult.error);
  if (!existingResult.data) throw new Error("Kode redeem tidak ditemukan.");
  const existing = mapCode(existingResult.data as CodeRow);
  if (parsed.maxClaims < existing.claimCount) {
    throw new Error(
      `Batas klaim tidak boleh kurang dari jumlah klaim yang sudah masuk (${existing.claimCount}).`,
    );
  }

  const productName = await lookupProductName(parsed.productId);
  const result = await supabase
    .from("redeem_codes")
    .update({
      code: parsed.code,
      product_id: parsed.productId,
      product_name: productName,
      download_url: parsed.downloadUrl,
      max_claims: parsed.maxClaims,
      updated_at: Date.now(),
    })
    .eq("id", id)
    .select("*")
    .single();
  if (result.error) {
    if (isUniqueViolation(result.error)) {
      throw new Error(`Kode redeem "${parsed.code}" sudah dipakai. Gunakan kode lain.`);
    }
    throw dbError(result.error);
  }
  return mapCode(result.data as CodeRow);
}

export async function deleteRedeemCode(id: string): Promise<void> {
  if (!id) throw new Error("ID kode redeem tidak valid.");
  const supabase = getSupabase();
  const result = await supabase.from("redeem_codes").delete().eq("id", id);
  if (result.error) throw dbError(result.error);
}

export type ClaimOutcome =
  | { ok: true; purchase: RedeemPurchase }
  | { ok: false; status: number; error: string };

export async function claimRedeemCode(codeInput: unknown, userIdInput: unknown): Promise<ClaimOutcome> {
  const code = normalizeRedeemCode(typeof codeInput === "string" ? codeInput : "");
  const userId = normalizeUserId(typeof userIdInput === "string" ? userIdInput : "");

  if (!code) return { ok: false, status: 400, error: "Kode redeem wajib diisi." };
  if (!userId) return { ok: false, status: 400, error: "User ID wajib diisi." };
  if (userId.length > 80) {
    return { ok: false, status: 400, error: "User ID terlalu panjang (maksimal 80 karakter)." };
  }

  const supabase = getSupabase();
  const result = await supabase.rpc("claim_redeem_code", {
    p_code: code,
    p_user_id: userId,
  });
  if (result.error) {
    if (isMissingRelation(result.error)) {
      return { ok: false, status: 503, error: SETUP_HINT };
    }
    console.error("Gagal klaim redeem:", result.error);
    return { ok: false, status: 500, error: "Kode redeem gagal diproses. Coba lagi beberapa saat." };
  }

  const payload = result.data as
    | { ok: false; code?: string; message?: string }
    | { ok: true; claim: ClaimRow }
    | null;

  if (!payload) {
    return { ok: false, status: 500, error: "Kode redeem gagal diproses. Coba lagi beberapa saat." };
  }
  if (!payload.ok) {
    const status =
      payload.code === "not_found" ? 404 : payload.code === "limit_reached" ? 409 : 400;
    return {
      ok: false,
      status,
      error: payload.message || "Kode redeem tidak dapat dipakai.",
    };
  }
  return { ok: true, purchase: mapClaim(payload.claim) };
}
