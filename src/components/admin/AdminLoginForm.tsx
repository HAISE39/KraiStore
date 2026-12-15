"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  FolderKanban,
  LoaderCircle,
  LockKeyhole,
  Package,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { Brand } from "@/components/Brand";
import { useStore } from "@/lib/store";

const FEATURES = [
  { icon: FolderKanban, text: "Kelola kategori dan deskripsinya" },
  { icon: Package, text: "Atur produk, harga, dan status tampil" },
  { icon: Settings, text: "Ubah identitas serta warna toko" },
];

export function AdminLoginForm() {
  const router = useRouter();
  const { settings } = useStore();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    if (!password.trim()) {
      setError("Password wajib diisi.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        error?: string;
        redirectTo?: string;
      };
      if (!response.ok) {
        setError(result.error ?? "Login gagal. Silakan coba lagi.");
        setLoading(false);
        return;
      }
      router.replace(result.redirectTo ?? "/admin");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.");
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center overflow-hidden bg-[#07050D] py-8 sm:py-10">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(76,29,149,0.42),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(139,92,246,0.16),_transparent_52%)]" />
        <div className="bg-grid fade-mask-b absolute inset-x-0 top-0 h-[520px] opacity-40" />
        <div className="absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-brand/20 blur-[120px] animate-pulse-glow" />
        <div className="noise-overlay absolute inset-0" />
      </div>

      <div className="shell relative">
        <div className="grid items-stretch gap-6 lg:grid-cols-[1.04fr_0.96fr]">
          <section className="panel relative hidden min-h-[640px] flex-col justify-between overflow-hidden p-10 lg:flex xl:p-12">
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand/25 blur-[90px]"
              aria-hidden="true"
            />
            <img
              src="/images/hero-art.webp"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 -right-14 w-[340px] opacity-45 [mask-image:radial-gradient(circle_at_center,black_35%,transparent_72%)]"
            />
            <span
              className="pointer-events-none absolute -left-4 top-24 select-none font-display text-[180px] font-extrabold leading-none tracking-tighter text-white/[0.025]"
              aria-hidden="true"
            >
              K
            </span>

            <div className="relative">
              <Brand
                name={settings.storeName}
                logoUrl={settings.logoUrl}
                size="lg"
                subtitle="Admin Panel"
              />
            </div>

            <div className="relative max-w-lg">
              <span className="eyebrow">
                <ShieldCheck size={12} className="text-brand" />
                Admin Access
              </span>
              <h1 className="mt-5 font-display text-[40px] font-extrabold leading-[1.06] tracking-[-0.04em] text-white xl:text-[46px]">
                Kendalikan katalog dari <span className="text-gradient">satu ruang.</span>
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/55">
                Masuk untuk mengatur kategori, produk, galeri gambar, dan identitas
                toko {settings.storeName}.
              </p>
              <ul className="mt-7 space-y-3">
                {FEATURES.map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <li key={feature.text} className="flex items-center gap-3 text-sm text-white/65">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-brand">
                        <Icon size={15} />
                      </span>
                      {feature.text}
                    </li>
                  );
                })}
              </ul>
            </div>

            <p className="relative flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-white/30">
              <LockKeyhole size={12} />
              Akses terbatas · Tanpa pendaftaran publik
            </p>
          </section>

          <section className="flex items-center justify-center">
            <div className="panel relative w-full max-w-[470px] overflow-hidden p-6 sm:p-8 lg:p-9">
              <div
                className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand/20 blur-3xl"
                aria-hidden="true"
              />
              <div className="relative">
                <div className="flex items-center justify-between gap-3 lg:hidden">
                  <Brand name={settings.storeName} logoUrl={settings.logoUrl} size="sm" />
                  <Link href="/" className="link-muted inline-flex items-center gap-1.5 text-xs">
                    <ArrowLeft size={13} />
                    Toko
                  </Link>
                </div>

                <span className="mt-7 flex h-12 w-12 items-center justify-center rounded-2xl border border-brand/30 bg-brand/15 text-brand lg:mt-0">
                  <LockKeyhole size={21} />
                </span>
                <h2 className="mt-5 font-display text-[28px] font-extrabold tracking-[-0.035em] text-white sm:text-[32px]">
                  Admin Login
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-white/50">
                  Masukkan password admin untuk melanjutkan ke dashboard {settings.storeName}.
                </p>

                <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
                  <input
                    type="text"
                    name="username"
                    autoComplete="username"
                    value="admin"
                    readOnly
                    tabIndex={-1}
                    aria-hidden="true"
                    className="hidden"
                  />
                  <div>
                    <label htmlFor="admin-password" className="field-label">
                      Password Admin
                    </label>
                    <div className="relative">
                      <LockKeyhole
                        size={16}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
                      />
                      <input
                        id="admin-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(event) => {
                          setPassword(event.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="Masukkan password"
                        autoComplete="current-password"
                        autoFocus
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? "admin-password-error" : undefined}
                        className="input-base h-12 rounded-2xl pl-11 pr-12"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((value) => !value)}
                        aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                        className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-white/40 transition hover:bg-white/[0.07] hover:text-white"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {error ? (
                    <div
                      id="admin-password-error"
                      role="alert"
                      className="flex items-start gap-2.5 rounded-2xl border border-rose-400/25 bg-rose-500/[0.09] px-4 py-3 text-[13px] leading-relaxed text-rose-100"
                    >
                      <AlertCircle size={16} className="mt-0.5 shrink-0 text-rose-300" />
                      <span>{error}</span>
                    </div>
                  ) : null}

                  <button type="submit" disabled={loading} className="btn-primary h-12 w-full">
                    {loading ? (
                      <>
                        <LoaderCircle size={17} className="animate-spin" />
                        Memeriksa...
                      </>
                    ) : (
                      <>
                        <LockKeyhole size={16} />
                        Masuk ke Dashboard
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-6 flex flex-col gap-3 border-t border-white/[0.07] pt-5">
                  <p className="flex items-start gap-2 text-[11px] leading-relaxed text-white/35">
                    <ShieldCheck size={13} className="mt-0.5 shrink-0 text-brand/80" />
                    Password diperiksa di server. Sesi disimpan dalam cookie HttpOnly
                    yang berlaku 8 jam.
                  </p>
                  <Link
                    href="/"
                    className="link-muted hidden items-center gap-1.5 text-xs lg:inline-flex"
                  >
                    <ArrowLeft size={13} />
                    Kembali ke toko
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
