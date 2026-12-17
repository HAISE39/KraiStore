"use client";

import { useState } from "react";
import {
  BadgeCheck,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Gift,
  KeyRound,
  LoaderCircle,
  ShieldCheck,
  Ticket,
  TriangleAlert,
} from "lucide-react";
import { normalizeRedeemCode, type RedeemPurchase } from "@/lib/redeem";

const STEPS = [
  {
    number: "01",
    icon: Ticket,
    title: "Masukkan kode",
    description: "Ketik kode redeem yang Anda terima dari admin toko.",
  },
  {
    number: "02",
    icon: BadgeCheck,
    title: "Isi User ID",
    description: "Masukkan User ID pembeli agar pembelian tercatat dengan benar.",
  },
  {
    number: "03",
    icon: Download,
    title: "Terima hasil",
    description: "Produk dan link unduhan langsung muncul bersama ID dan resi pembelian.",
  },
];

function formatDateTime(value: number): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function RedeemForm() {
  const [code, setCode] = useState("");
  const [userId, setUserId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [purchase, setPurchase] = useState<RedeemPurchase | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const cleanCode = normalizeRedeemCode(code);
    const cleanUserId = userId.trim();
    if (!cleanCode) {
      setError("Kode redeem wajib diisi.");
      return;
    }
    if (!cleanUserId) {
      setError("User ID wajib diisi.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: cleanCode, userId: cleanUserId }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { purchase?: RedeemPurchase; error?: unknown }
        | null;
      if (!response.ok || !payload?.purchase) {
        setPurchase(null);
        setError(
          typeof payload?.error === "string"
            ? payload.error
            : "Redeem gagal diproses. Coba lagi beberapa saat.",
        );
        return;
      }
      setPurchase(payload.purchase);
      setCode("");
      setUserId("");
      setCopied(null);
    } catch {
      setPurchase(null);
      setError("Redeem gagal diproses. Periksa koneksi internet lalu coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  async function copyText(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied((current) => (current === key ? null : current)), 2000);
    } catch {
      // Clipboard tidak tersedia: pembeli bisa menyalin teks secara manual.
    }
  }

  return (
    <section className="shell pb-16 sm:pb-20">
      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div className="panel relative overflow-hidden p-6 sm:p-8">
          <div
            className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-brand/20 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative">
            <span className="eyebrow">
              <KeyRound size={12} className="text-brand" />
              Form Redeem
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-white sm:text-[28px]">
              Masukkan kode dan User ID Anda.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/50">
              Pastikan kode dan User ID benar. Setiap redeem yang berhasil akan mendapatkan ID
              pembelian dan nomor resi.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-2xl border border-rose-400/25 bg-rose-500/[0.09] px-4 py-3.5 text-sm text-rose-100"
                >
                  <TriangleAlert size={17} className="mt-0.5 shrink-0 text-rose-300" />
                  <p className="leading-relaxed">{error}</p>
                </div>
              ) : null}

              <div>
                <label htmlFor="redeem-code-input" className="field-label">
                  Kode Redeem <span className="text-brand">*</span>
                </label>
                <input
                  id="redeem-code-input"
                  value={code}
                  onChange={(event) => setCode(normalizeRedeemCode(event.target.value))}
                  placeholder="Contoh: KRAI-AB12-CD34"
                  maxLength={32}
                  autoComplete="off"
                  className="input-base font-mono uppercase tracking-[0.08em]"
                />
              </div>

              <div>
                <label htmlFor="redeem-user-id" className="field-label">
                  User ID <span className="text-brand">*</span>
                </label>
                <input
                  id="redeem-user-id"
                  value={userId}
                  onChange={(event) => setUserId(event.target.value)}
                  placeholder="Contoh: ID game atau username Anda"
                  maxLength={80}
                  autoComplete="off"
                  className="input-base"
                />
                <p className="mt-1.5 text-[11px] text-white/35">
                  User ID dipakai untuk mencatat jumlah dan produk pembelian Anda.
                </p>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
                {submitting ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Gift size={16} />
                )}
                {submitting ? "Memproses..." : "Redeem Sekarang"}
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-5">
          {purchase ? (
            <div className="relative overflow-hidden rounded-3xl border border-emerald-400/25 bg-[#0B0716] p-6 shadow-card sm:p-7">
              <div
                className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-emerald-400/15 blur-3xl"
                aria-hidden="true"
              />
              <div className="relative">
                <span className="chip border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
                  <CheckCircle2 size={12} />
                  Redeem Berhasil
                </span>
                <h2 className="mt-4 font-display text-xl font-bold leading-tight tracking-[-0.02em] text-white sm:text-2xl">
                  {purchase.productName || "Produk"}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-white/45">
                  Simpan ID pembelian dan nomor resi berikut sebagai bukti pembelian Anda.
                </p>

                <dl className="mt-5 space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-[11px] uppercase tracking-[0.14em] text-white/35">
                      ID Pembelian
                    </dt>
                    <dd className="flex items-center gap-1.5 font-mono text-xs font-semibold text-brand">
                      {purchase.purchaseId}
                      <button
                        type="button"
                        onClick={() => void copyText(purchase.purchaseId, "purchase")}
                        aria-label="Salin ID pembelian"
                        title="Salin ID pembelian"
                        className="flex h-6 w-6 items-center justify-center rounded-full text-white/35 transition hover:bg-white/[0.08] hover:text-white"
                      >
                        {copied === "purchase" ? (
                          <Check size={12} className="text-emerald-300" />
                        ) : (
                          <Copy size={12} />
                        )}
                      </button>
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 border-t border-white/[0.06] pt-3">
                    <dt className="text-[11px] uppercase tracking-[0.14em] text-white/35">
                      No. Resi
                    </dt>
                    <dd className="font-mono text-xs font-semibold text-white/80">
                      {purchase.receiptNo}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 border-t border-white/[0.06] pt-3">
                    <dt className="text-[11px] uppercase tracking-[0.14em] text-white/35">
                      User ID
                    </dt>
                    <dd className="break-all text-right text-xs font-semibold text-white/80">
                      {purchase.userId}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 border-t border-white/[0.06] pt-3">
                    <dt className="text-[11px] uppercase tracking-[0.14em] text-white/35">
                      Kode
                    </dt>
                    <dd className="font-mono text-[11px] text-white/60">{purchase.code}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 border-t border-white/[0.06] pt-3">
                    <dt className="text-[11px] uppercase tracking-[0.14em] text-white/35">
                      Tanggal
                    </dt>
                    <dd className="text-right text-xs text-white/60">
                      {formatDateTime(purchase.createdAt)}
                    </dd>
                  </div>
                </dl>

                <a
                  href={purchase.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary mt-5 w-full"
                >
                  <Download size={16} />
                  Unduh Produk
                </a>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-white/35">
                  <ShieldCheck size={12} className="text-brand" />
                  Link unduhan dibuka di tab baru.
                </p>
              </div>
            </div>
          ) : (
            <div className="panel p-6 sm:p-7">
              <span className="eyebrow">
                <span className="h-1 w-1 rounded-full bg-brand" />
                Cara redeem
              </span>
              <ul className="mt-5 space-y-4">
                {STEPS.map((step) => {
                  const Icon = step.icon;
                  return (
                    <li key={step.number} className="flex items-start gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-brand/10 text-brand">
                        <Icon size={17} />
                      </span>
                      <div>
                        <p className="font-display text-sm font-semibold text-white">
                          {step.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-white/45">
                          {step.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5 text-xs leading-relaxed text-white/40">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-brand" />
            <p>
              Kode redeem hanya dapat diklaim sesuai batas klaim yang diatur admin. Bila kode tidak
              dikenali atau batas klaim habis, hubungi admin toko.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
