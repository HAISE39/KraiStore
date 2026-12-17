"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Gift,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Shuffle,
  ShoppingBag,
  Ticket,
  Trash2,
  TriangleAlert,
  Users,
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Modal } from "@/components/admin/Modal";
import { Toast, type NoticeState } from "@/components/admin/Toast";
import { cn, formatDate, formatNumber } from "@/lib/format";
import {
  MAX_CLAIMS_LIMIT,
  generateRedeemCode,
  normalizeRedeemCode,
  type RedeemAdminData,
  type RedeemCode,
  type RedeemPurchase,
} from "@/lib/redeem";
import { useStore } from "@/lib/store";

function formatDateTime(value: number): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function RedeemManager() {
  const { products, ready } = useStore();
  const [data, setData] = useState<RedeemAdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RedeemCode | null>(null);
  const [codeInput, setCodeInput] = useState("");
  const [productId, setProductId] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [maxClaims, setMaxClaims] = useState("1");
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<RedeemCode | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch("/api/admin/redeem", { cache: "no-store" });
      const payload = (await response.json().catch(() => null)) as
        | (RedeemAdminData & { error?: unknown })
        | null;
      if (!response.ok || !payload || !Array.isArray(payload.codes)) {
        setLoadError(
          typeof payload?.error === "string"
            ? payload.error
            : "Data redeem gagal dimuat. Coba muat ulang halaman.",
        );
        return;
      }
      setData({ codes: payload.codes, purchases: payload.purchases, buyers: payload.buyers });
    } catch {
      setLoadError("Data redeem gagal dimuat. Periksa koneksi internet lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!copiedKey) return;
    const timer = window.setTimeout(() => setCopiedKey(null), 2000);
    return () => window.clearTimeout(timer);
  }, [copiedKey]);

  function openCreate() {
    setEditing(null);
    setCodeInput(generateRedeemCode());
    const firstActive = products.find((product) => product.status === "active") ?? products[0];
    setProductId(firstActive?.id ?? "");
    setDownloadUrl("");
    setMaxClaims("1");
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(code: RedeemCode) {
    setEditing(code);
    setCodeInput(code.code);
    setProductId(code.productId ?? "");
    setDownloadUrl(code.downloadUrl);
    setMaxClaims(String(code.maxClaims));
    setFormError(null);
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;
    setModalOpen(false);
    setFormError(null);
  }

  async function copyText(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
    } catch {
      setNotice({ tone: "error", message: "Gagal menyalin. Salin teks secara manual." });
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const cleanCode = normalizeRedeemCode(codeInput);
    const limit = Math.round(Number(maxClaims));
    if (!cleanCode) {
      setFormError("Kode redeem wajib diisi. Kosongkan dan simpan untuk memakai kode acak.");
      return;
    }
    if (!productId) {
      setFormError("Pilih produk yang akan di-redeem.");
      return;
    }
    if (!/^https?:\/\/.+/i.test(downloadUrl.trim())) {
      setFormError("Link unduhan harus diawali http:// atau https://.");
      return;
    }
    if (!Number.isFinite(limit) || limit < 1 || limit > MAX_CLAIMS_LIMIT) {
      setFormError(`Batas klaim harus antara 1 dan ${formatNumber(MAX_CLAIMS_LIMIT)}.`);
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const response = await fetch("/api/admin/redeem", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing?.id,
          code: cleanCode,
          productId,
          downloadUrl: downloadUrl.trim(),
          maxClaims: limit,
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { code?: RedeemCode; error?: unknown }
        | null;
      if (!response.ok || !payload?.code) {
        setFormError(
          typeof payload?.error === "string"
            ? payload.error
            : "Kode redeem gagal disimpan. Coba lagi.",
        );
        return;
      }
      setModalOpen(false);
      setNotice({
        tone: "success",
        message: editing
          ? `Kode redeem ${payload.code.code} berhasil diperbarui.`
          : `Kode redeem ${payload.code.code} berhasil dibuat.`,
      });
      void load();
    } catch {
      setFormError("Kode redeem gagal disimpan. Periksa koneksi internet lalu coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const response = await fetch("/api/admin/redeem", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deleteTarget.id }),
      });
      const payload = (await response.json().catch(() => null)) as { error?: unknown } | null;
      if (!response.ok) {
        setNotice({
          tone: "error",
          message:
            typeof payload?.error === "string"
              ? payload.error
              : "Kode redeem gagal dihapus. Coba lagi.",
        });
        return;
      }
      setNotice({ tone: "success", message: `Kode redeem ${deleteTarget.code} berhasil dihapus.` });
      setDeleteTarget(null);
      void load();
    } catch {
      setNotice({
        tone: "error",
        message: "Kode redeem gagal dihapus. Periksa koneksi internet lalu coba lagi.",
      });
    } finally {
      setDeleting(false);
    }
  }

  const stats = useMemo(() => {
    const codes = data?.codes ?? [];
    const purchases = data?.purchases ?? [];
    return {
      totalCodes: codes.length,
      available: codes.filter((code) => code.claimCount < code.maxClaims).length,
      totalClaims: codes.reduce((sum, code) => sum + code.claimCount, 0),
      totalPurchases: purchases.length,
    };
  }, [data]);

  const selectedMissing =
    editing?.productId && !products.some((product) => product.id === editing.productId);

  const productOptions = useMemo(() => {
    const sorted = [...products].sort((a, b) => {
      if (a.status !== b.status) return a.status === "active" ? -1 : 1;
      return a.name.localeCompare(b.name, "id");
    });
    return sorted;
  }, [products]);

  if (!ready) {
    return (
      <div className="space-y-5" role="status" aria-live="polite">
        <div className="h-8 w-64 animate-pulse rounded-2xl bg-white/[0.06]" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-[120px] animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03]"
            />
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Kode",
      value: stats.totalCodes,
      caption: "Semua kode redeem",
      icon: Ticket,
      tone: "border-brand/25 bg-brand/10 text-brand",
    },
    {
      label: "Kode Tersedia",
      value: stats.available,
      caption: "Masih bisa diklaim",
      icon: Gift,
      tone: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
    },
    {
      label: "Total Klaim",
      value: stats.totalClaims,
      caption: "Klaim dari semua kode",
      icon: CheckCircle2,
      tone: "border-violet-400/25 bg-violet-500/10 text-violet-200",
    },
    {
      label: "Pembelian Valid",
      value: stats.totalPurchases,
      caption: "Pembeli yang sudah redeem",
      icon: ShoppingBag,
      tone: "border-amber-400/25 bg-amber-400/10 text-amber-200",
    },
  ];

  return (
    <div>
      <AdminPageHeader
        eyebrow="Redeem Code"
        title="Kelola Redeem Code"
        description="Buat kode klaim untuk pembeli, pilih produk dan link unduhannya, atur batas klaim, lalu pantau pembelian yang sah."
        actions={
          <>
            <button type="button" onClick={() => void load()} className="btn-secondary" disabled={loading}>
              <RefreshCw size={15} className={cn(loading && "animate-spin")} />
              Muat Ulang
            </button>
            <button type="button" onClick={openCreate} className="btn-primary">
              <Plus size={16} />
              Buat Kode
            </button>
          </>
        }
      />

      {loadError ? (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-400/25 bg-rose-500/[0.09] px-4 py-3.5 text-sm text-rose-100"
        >
          <TriangleAlert size={17} className="mt-0.5 shrink-0 text-rose-300" />
          <div className="flex-1 leading-relaxed">
            <p>{loadError}</p>
            {loadError.includes("schema.sql") ? (
              <p className="mt-1 text-xs text-rose-100/70">
                Buka Supabase → SQL Editor → tempel seluruh isi <code>supabase/schema.sql</code> → Run.
                Lalu tekan Muat Ulang.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="admin-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">
                    {card.label}
                  </p>
                  <p className="mt-3 font-display text-[34px] font-extrabold leading-none tracking-[-0.04em] text-white">
                    {formatNumber(card.value)}
                  </p>
                </div>
                <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border", card.tone)}>
                  <Icon size={19} />
                </span>
              </div>
              <p className="mt-4 border-t border-white/[0.06] pt-3 text-[11px] text-white/40">
                {card.caption}
              </p>
            </div>
          );
        })}
      </div>

      <section className="admin-card mt-6 overflow-hidden">
        <div className="flex flex-col gap-1 border-b border-white/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold tracking-tight text-white">
              Daftar Kode Redeem
            </h2>
            <p className="mt-0.5 text-xs text-white/40">
              Bagikan kode ke pembeli. Setiap klaim mengurangi sisa batas klaim.
            </p>
          </div>
        </div>

        {loading && !data ? (
          <div className="flex items-center justify-center gap-2 px-5 py-12 text-sm text-white/40">
            <LoaderCircle size={16} className="animate-spin" />
            Memuat kode redeem...
          </div>
        ) : !data || data.codes.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-brand">
              <Ticket size={20} />
            </span>
            <p className="mt-4 font-display text-sm font-semibold text-white">Belum ada kode redeem</p>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-white/45">
              Buat kode pertama, pilih produk dan link unduhan yang akan diterima pembeli.
            </p>
            <button type="button" onClick={openCreate} className="btn-primary mt-5 px-4 py-2.5 text-xs">
              <Plus size={14} />
              Buat Kode
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] font-display text-[10px] uppercase tracking-[0.16em] text-white/35">
                  <th className="px-5 py-3 font-semibold">Kode</th>
                  <th className="px-5 py-3 font-semibold">Produk</th>
                  <th className="px-5 py-3 font-semibold">Link Unduhan</th>
                  <th className="px-5 py-3 font-semibold">Klaim</th>
                  <th className="px-5 py-3 font-semibold">Dibuat</th>
                  <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.055]">
                {data.codes.map((code) => {
                  const full = code.claimCount >= code.maxClaims;
                  const remaining = Math.max(0, code.maxClaims - code.claimCount);
                  return (
                    <tr key={code.id} className="transition-colors hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg border border-brand/25 bg-brand/10 px-2.5 py-1 font-mono text-xs font-bold tracking-[0.08em] text-brand">
                            {code.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => void copyText(code.code, `code-${code.id}`)}
                            aria-label={`Salin kode ${code.code}`}
                            title="Salin kode"
                            className="flex h-7 w-7 items-center justify-center rounded-full text-white/35 transition hover:bg-white/[0.08] hover:text-white"
                          >
                            {copiedKey === `code-${code.id}` ? (
                              <Check size={13} className="text-emerald-300" />
                            ) : (
                              <Copy size={13} />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-display text-[13px] font-semibold text-white">
                          {code.productName || "-"}
                        </p>
                        <p className="mt-0.5 text-[11px] text-white/35">
                          {products.find((product) => product.id === code.productId)?.productId ??
                            "Produk tidak ditemukan di katalog"}
                        </p>
                      </td>
                      <td className="max-w-[220px] px-5 py-3.5">
                        <a
                          href={code.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex max-w-full items-center gap-1.5 text-xs text-white/60 underline decoration-white/20 underline-offset-4 transition hover:text-brand"
                        >
                          <Download size={12} className="shrink-0" />
                          <span className="truncate">{code.downloadUrl}</span>
                        </a>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-xs text-white/65">
                          <span className="font-semibold text-white">{formatNumber(code.claimCount)}</span>{" "}
                          / {formatNumber(code.maxClaims)}
                        </p>
                        <span
                          className={cn(
                            "chip mt-1.5",
                            full
                              ? "border-rose-400/20 bg-rose-500/10 text-rose-200"
                              : "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
                          )}
                        >
                          <span className={cn("h-1.5 w-1.5 rounded-full", full ? "bg-rose-300" : "bg-emerald-400")} />
                          {full ? "Habis" : `Sisa ${formatNumber(remaining)}`}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-white/45">{formatDate(code.createdAt)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(code)}
                            aria-label={`Edit kode ${code.code}`}
                            title="Edit"
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-white/50 transition hover:border-brand/40 hover:bg-brand hover:text-white"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(code)}
                            aria-label={`Hapus kode ${code.code}`}
                            title="Hapus"
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-white/50 transition hover:border-rose-400/40 hover:bg-rose-500/20 hover:text-rose-200"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-card mt-6 overflow-hidden">
        <div className="border-b border-white/[0.06] px-5 py-4">
          <h2 className="font-display text-base font-semibold tracking-tight text-white">
            Data Pembelian Valid
          </h2>
          <p className="mt-0.5 text-xs text-white/40">
            Jumlah pembelian per User ID beserta produk yang dibeli dari setiap redeem yang berhasil.
          </p>
        </div>

        {!data || data.purchases.length === 0 ? (
          <p className="px-5 py-10 text-center text-xs text-white/40">
            Belum ada pembelian. Data akan muncul setelah pembeli berhasil redeem kode.
          </p>
        ) : (
          <div className="grid gap-5 p-5 xl:grid-cols-[0.85fr_1.35fr]">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <Users size={15} className="text-brand" />
                <h3 className="font-display text-sm font-semibold text-white">Pembeli (per User ID)</h3>
              </div>
              <ul className="space-y-2.5">
                {data.buyers.map((buyer) => (
                  <li
                    key={buyer.userId}
                    className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="min-w-0 break-all font-display text-[13px] font-semibold text-white">
                        {buyer.userId}
                      </p>
                      <span className="chip shrink-0 border-brand/25 bg-brand/10 text-brand">
                        {formatNumber(buyer.purchases)}x beli
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-white/45">
                      {buyer.products.join(", ")}
                    </p>
                    <p className="mt-1 text-[10px] text-white/30">
                      Terakhir: {formatDateTime(buyer.lastPurchaseAt)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0">
              <div className="mb-3 flex items-center gap-2">
                <ShoppingBag size={15} className="text-brand" />
                <h3 className="font-display text-sm font-semibold text-white">Riwayat Pembelian</h3>
              </div>
              <div className="max-h-[420px] overflow-auto rounded-2xl border border-white/[0.07]">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead className="sticky top-0 bg-[#0E0A1B]">
                    <tr className="border-b border-white/[0.07] font-display text-[10px] uppercase tracking-[0.14em] text-white/35">
                      <th className="px-4 py-3 font-semibold">ID Pembelian / Resi</th>
                      <th className="px-4 py-3 font-semibold">User ID</th>
                      <th className="px-4 py-3 font-semibold">Produk</th>
                      <th className="px-4 py-3 font-semibold">Kode</th>
                      <th className="px-4 py-3 font-semibold">Waktu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.055]">
                    {data.purchases.map((purchase: RedeemPurchase) => (
                      <tr key={purchase.id} className="align-top">
                        <td className="px-4 py-3">
                          <p className="font-mono text-[11px] font-semibold text-brand">
                            {purchase.purchaseId}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] text-white/40">
                            {purchase.receiptNo}
                          </p>
                        </td>
                        <td className="max-w-[140px] break-all px-4 py-3 text-white/75">
                          {purchase.userId}
                        </td>
                        <td className="px-4 py-3 text-white/75">{purchase.productName || "-"}</td>
                        <td className="px-4 py-3 font-mono text-[10px] text-white/50">{purchase.code}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-white/45">
                          {formatDateTime(purchase.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </section>

      {modalOpen ? (
        <Modal
          title={editing ? "Edit Kode Redeem" : "Buat Kode Redeem"}
          description={
            editing
              ? "Perbarui produk, link unduhan, atau batas klaim kode ini."
              : "Pilih produk dan link unduhan yang akan diterima pembeli setelah redeem berhasil."
          }
          onClose={closeModal}
          size="lg"
          footer={
            <>
              <button type="button" onClick={closeModal} disabled={saving} className="btn-secondary">
                Batal
              </button>
              <button type="submit" form="redeem-form" disabled={saving} className="btn-primary">
                {saving ? <LoaderCircle size={15} className="animate-spin" /> : null}
                {editing ? "Simpan Perubahan" : "Buat Kode"}
              </button>
            </>
          }
        >
          <form id="redeem-form" onSubmit={handleSubmit} className="space-y-5" noValidate>
            {formError ? (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl border border-rose-400/25 bg-rose-500/[0.09] px-4 py-3 text-xs text-rose-100"
              >
                <TriangleAlert size={15} className="mt-0.5 shrink-0 text-rose-300" />
                <p className="leading-relaxed">{formError}</p>
              </div>
            ) : null}

            <div>
              <label htmlFor="redeem-code" className="field-label">
                Kode Redeem <span className="text-brand">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="redeem-code"
                  value={codeInput}
                  onChange={(event) => setCodeInput(normalizeRedeemCode(event.target.value))}
                  placeholder="Contoh: KRAI-AB12-CD34"
                  maxLength={32}
                  className="input-base font-mono tracking-[0.06em]"
                />
                <button
                  type="button"
                  onClick={() => setCodeInput(generateRedeemCode())}
                  className="btn-secondary shrink-0 px-3.5"
                  title="Buat kode acak"
                >
                  <Shuffle size={15} />
                  Acak
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-white/35">
                4-32 karakter: huruf, angka, dan tanda minus. Tekan Acak untuk membuat kode otomatis.
              </p>
            </div>

            <div>
              <label htmlFor="redeem-product" className="field-label">
                Produk yang Di-redeem <span className="text-brand">*</span>
              </label>
              <select
                id="redeem-product"
                value={productId}
                onChange={(event) => setProductId(event.target.value)}
                className="input-base cursor-pointer"
              >
                {productOptions.length === 0 ? <option value="">Belum ada produk</option> : null}
                {selectedMissing ? (
                  <option value={editing?.productId ?? ""}>
                    {editing?.productName} (tidak ada di katalog)
                  </option>
                ) : null}
                {productOptions.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.productId} · {product.name}
                    {product.status === "draft" ? " (Draft)" : ""}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[11px] text-white/35">
                Produk ini tampil sebagai item yang didapat pembeli di halaman Redeem.
              </p>
            </div>

            <div>
              <label htmlFor="redeem-url" className="field-label">
                Link Unduhan <span className="text-brand">*</span>
              </label>
              <input
                id="redeem-url"
                value={downloadUrl}
                onChange={(event) => setDownloadUrl(event.target.value)}
                placeholder="https://drive.google.com/..."
                className="input-base"
                inputMode="url"
              />
              <p className="mt-1.5 text-[11px] text-white/35">
                Link ini diberikan ke pembeli setelah redeem berhasil. Pastikan link dapat diakses.
              </p>
            </div>

            <div>
              <label htmlFor="redeem-limit" className="field-label">
                Batas Klaim <span className="text-brand">*</span>
              </label>
              <input
                id="redeem-limit"
                type="number"
                min={1}
                max={MAX_CLAIMS_LIMIT}
                step={1}
                value={maxClaims}
                onChange={(event) => setMaxClaims(event.target.value)}
                className="input-base max-w-[180px]"
              />
              <p className="mt-1.5 text-[11px] text-white/35">
                Berapa kali kode ini boleh diklaim.
                {editing && editing.claimCount > 0
                  ? ` Sudah diklaim ${formatNumber(editing.claimCount)} kali, jadi batas minimal ${formatNumber(editing.claimCount)}.`
                  : ""}
              </p>
            </div>
          </form>
        </Modal>
      ) : null}

      {deleteTarget ? (
        <ConfirmDialog
          title="Hapus Kode Redeem"
          message={`Hapus kode ${deleteTarget.code}? Pembeli tidak bisa lagi memakai kode ini. Riwayat pembelian yang sudah masuk tetap tersimpan.`}
          confirmLabel="Hapus Kode"
          loading={deleting}
          onConfirm={() => void handleDelete()}
          onCancel={() => {
            if (!deleting) setDeleteTarget(null);
          }}
        />
      ) : null}

      <Toast notice={notice} onClose={() => setNotice(null)} />
    </div>
  );
}
