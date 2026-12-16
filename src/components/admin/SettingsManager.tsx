"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Info,
  LoaderCircle,
  RotateCcw,
  Save,
  ShieldCheck,
  Store,
} from "lucide-react";
import { Brand } from "@/components/Brand";
import { AdminLoading } from "@/components/admin/AdminLoading";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ImagePicker } from "@/components/admin/ImagePicker";
import { Toast, type NoticeState } from "@/components/admin/Toast";
import { cn, isValidHexColor } from "@/lib/format";
import { DEFAULT_SETTINGS } from "@/lib/seed";
import { useStore } from "@/lib/store";

const THEME_PRESETS = [
  { name: "Violet", value: "#8B5CF6" },
  { name: "Deep Purple", value: "#7C3AED" },
  { name: "Royal", value: "#6D28D9" },
  { name: "Amethyst", value: "#A855F7" },
  { name: "Indigo", value: "#6366F1" },
  { name: "Orchid", value: "#C026D3" },
];

export function SettingsManager() {
  const { settings, ready, updateSettings, resetStore } = useStore();
  const [storeName, setStoreName] = useState("");
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [heroDescription, setHeroDescription] = useState("");
  const [themeColor, setThemeColor] = useState("#8B5CF6");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const [saving, setSaving] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!ready || initializedRef.current) return;
    setStoreName(settings.storeName);
    setDescription(settings.description);
    setLogoUrl(settings.logoUrl);
    setHeroDescription(settings.heroDescription);
    setThemeColor(settings.themeColor);
    initializedRef.current = true;
  }, [ready, settings]);

  const safeColor = isValidHexColor(themeColor) ? themeColor : "#8B5CF6";
  const dirty =
    storeName !== settings.storeName ||
    description !== settings.description ||
    logoUrl !== settings.logoUrl ||
    heroDescription !== settings.heroDescription ||
    themeColor !== settings.themeColor;

  if (!ready) return <AdminLoading label="Memuat pengaturan toko..." />;

  function clearError(key: string) {
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const next: Record<string, string> = {};
    if (!storeName.trim()) next.storeName = "Nama toko wajib diisi.";
    if (storeName.trim().length > 32) next.storeName = "Nama toko maksimal 32 karakter.";
    if (!description.trim()) next.description = "Deskripsi toko wajib diisi.";
    if (!heroDescription.trim()) next.heroDescription = "Deskripsi hero section wajib diisi.";
    if (!isValidHexColor(themeColor)) next.themeColor = "Gunakan kode warna hex 6 digit, contoh #8B5CF6.";

    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setSaving(true);
    updateSettings({
      storeName: storeName.trim(),
      description: description.trim(),
      logoUrl,
      heroDescription: heroDescription.trim(),
      themeColor: themeColor.toUpperCase(),
    });
    setSaving(false);
    setErrors({});
    setNotice({
      tone: "success",
      message: "Pengaturan toko berhasil disimpan dan langsung diterapkan ke frontend.",
    });
  }

  function handleReset() {
    resetStore();
    setStoreName(DEFAULT_SETTINGS.storeName);
    setDescription(DEFAULT_SETTINGS.description);
    setLogoUrl(DEFAULT_SETTINGS.logoUrl);
    setHeroDescription(DEFAULT_SETTINGS.heroDescription);
    setThemeColor(DEFAULT_SETTINGS.themeColor);
    setResetOpen(false);
    setErrors({});
    setNotice({
      tone: "success",
      message: "Data contoh dikembalikan: kategori, produk, dan pengaturan toko telah direset.",
    });
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="Pengaturan"
        title="Store Settings"
        description="Atur identitas dasar KraiStore. Perubahan yang disimpan langsung berlaku di seluruh halaman toko."
      />

      <form onSubmit={handleSave} noValidate>
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
          <div className="space-y-5">
            <section className="panel p-5 sm:p-6">
              <div className="mb-5 flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-brand/25 bg-brand/10 font-display text-[11px] font-bold text-brand">
                  01
                </span>
                <div>
                  <h2 className="font-display text-base font-semibold tracking-tight text-white">
                    Identitas Toko
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-white/40">
                    Nama dan deskripsi ini dipakai di header, footer, dan halaman tentang.
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label htmlFor="store-name" className="field-label">
                    Nama Toko <span className="text-brand">*</span>
                  </label>
                  <input
                    id="store-name"
                    value={storeName}
                    onChange={(event) => {
                      setStoreName(event.target.value);
                      clearError("storeName");
                    }}
                    maxLength={40}
                    placeholder="KraiStore"
                    className={cn("input-base", errors.storeName && "border-rose-400/50")}
                  />
                  {errors.storeName ? (
                    <p className="mt-1.5 text-xs text-rose-300">{errors.storeName}</p>
                  ) : (
                    <p className="mt-1.5 text-[11px] text-white/30">
                      Nama juga otomatis dipakai pada judul sambutan di hero section.
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="store-description" className="field-label">
                    Deskripsi Toko <span className="text-brand">*</span>
                  </label>
                  <textarea
                    id="store-description"
                    value={description}
                    onChange={(event) => {
                      setDescription(event.target.value);
                      clearError("description");
                    }}
                    rows={3}
                    maxLength={300}
                    placeholder="Ceritakan secara singkat apa yang ditawarkan toko Anda."
                    className={cn("input-base resize-none", errors.description && "border-rose-400/50")}
                  />
                  <div className="mt-1.5 flex justify-between gap-3 text-[11px] text-white/30">
                    <span>{errors.description ? <span className="text-rose-300">{errors.description}</span> : "Tampil di footer dan halaman Tentang."}</span>
                    <span className="shrink-0">{description.length}/300</span>
                  </div>
                </div>

                <div>
                  <span className="field-label">Logo Toko (opsional)</span>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <ImagePicker
                      value={logoUrl}
                      onChange={setLogoUrl}
                      aspect="square"
                      maxDimension={600}
                      maxLength={250_000}
                      emptyTitle="Unggah logo"
                      emptyHint="PNG, JPG, atau WebP. Maks. 8 MB."
                      className="w-full max-w-[190px] shrink-0"
                    />
                    <div className="min-w-0 flex-1 rounded-2xl border border-white/[0.07] bg-black/20 p-4">
                      <p className="font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                        Pratinjau logo
                      </p>
                      <div className="mt-3">
                        <Brand
                          name={storeName.trim() || "KraiStore"}
                          logoUrl={logoUrl}
                          size="md"
                          subtitle="Digital Gaming Store"
                        />
                      </div>
                      <p className="mt-3 text-[11px] leading-relaxed text-white/35">
                        Tanpa logo, KraiStore memakai monogram vektor bawaan. Logo
                        disarankan berbentuk persegi agar tidak terpotong.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="panel p-5 sm:p-6">
              <div className="mb-5 flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-brand/25 bg-brand/10 font-display text-[11px] font-bold text-brand">
                  02
                </span>
                <div>
                  <h2 className="font-display text-base font-semibold tracking-tight text-white">
                    Hero Section
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-white/40">
                    Judul sambutan mengikuti nama toko. Deskripsi di bawah ini tampil di
                    bagian pembuka halaman utama.
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="hero-description" className="field-label">
                  Hero Section Description <span className="text-brand">*</span>
                </label>
                <textarea
                  id="hero-description"
                  value={heroDescription}
                  onChange={(event) => {
                    setHeroDescription(event.target.value);
                    clearError("heroDescription");
                  }}
                  rows={4}
                  maxLength={320}
                  placeholder="Tuliskan kalimat pembuka yang hangat untuk pengunjung toko."
                  className={cn("input-base resize-none leading-relaxed", errors.heroDescription && "border-rose-400/50")}
                />
                <div className="mt-1.5 flex justify-between gap-3 text-[11px] text-white/30">
                  <span>{errors.heroDescription ? <span className="text-rose-300">{errors.heroDescription}</span> : "Disarankan 1–2 kalimat, sekitar 120–220 karakter."}</span>
                  <span className="shrink-0">{heroDescription.length}/320</span>
                </div>
              </div>
            </section>

            <section className="panel p-5 sm:p-6">
              <div className="mb-5 flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-brand/25 bg-brand/10 font-display text-[11px] font-bold text-brand">
                  03
                </span>
                <div>
                  <h2 className="font-display text-base font-semibold tracking-tight text-white">
                    Warna Tema Utama
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-white/40">
                    Warna ini dipakai untuk tombol, aksen, dan pencahayaan halus di
                    seluruh antarmuka.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {THEME_PRESETS.map((preset) => {
                  const active = safeColor.toUpperCase() === preset.value;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => {
                        setThemeColor(preset.value);
                        clearError("themeColor");
                      }}
                      aria-pressed={active}
                      className={cn(
                        "group flex flex-col items-center gap-2 rounded-2xl border p-3 transition-all",
                        active
                          ? "border-white/25 bg-white/[0.06]"
                          : "border-white/[0.07] bg-white/[0.02] hover:border-white/15",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-full border-2 transition",
                          active ? "border-white scale-105" : "border-white/10 group-hover:scale-105",
                        )}
                        style={{ backgroundColor: preset.value }}
                      >
                        {active ? <CheckCircle2 size={14} className="text-white" /> : null}
                      </span>
                      <span className="font-display text-[10px] font-semibold text-white/60">
                        {preset.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="theme-color-picker" className="field-label">
                    Pilih Warna Kustom
                  </label>
                  <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-black/30 p-2">
                    <input
                      id="theme-color-picker"
                      type="color"
                      value={safeColor}
                      onChange={(event) => {
                        setThemeColor(event.target.value.toUpperCase());
                        clearError("themeColor");
                      }}
                      className="h-10 w-14 cursor-pointer rounded-xl border border-white/10 bg-transparent p-0.5"
                    />
                    <span className="text-xs text-white/45">Klik untuk membuka palet warna.</span>
                  </div>
                </div>
                <div>
                  <label htmlFor="theme-color-hex" className="field-label">
                    Kode Hex
                  </label>
                  <input
                    id="theme-color-hex"
                    value={themeColor}
                    onChange={(event) => {
                      setThemeColor(event.target.value);
                      clearError("themeColor");
                    }}
                    maxLength={7}
                    spellCheck={false}
                    placeholder="#8B5CF6"
                    className={cn(
                      "input-base font-mono uppercase",
                      errors.themeColor && "border-rose-400/50",
                    )}
                  />
                  {errors.themeColor ? (
                    <p className="mt-1.5 text-xs text-rose-300">{errors.themeColor}</p>
                  ) : null}
                </div>
              </div>
            </section>
          </div>

          <aside className="space-y-4 xl:sticky xl:top-6">
            <section className="panel overflow-hidden p-4">
              <p className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">
                Pratinjau Identitas
              </p>
              <div
                className="relative mt-3 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0A0714] p-4"
                style={{
                  backgroundImage: `radial-gradient(ellipse at top left, ${safeColor}40, transparent 62%)`,
                }}
              >
                <Brand
                  name={storeName.trim() || "KraiStore"}
                  logoUrl={logoUrl}
                  size="md"
                />
                <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-white/55">
                  {description.trim() || "Deskripsi toko akan tampil di sini."}
                </p>
                <div className="mt-4 rounded-xl border border-white/[0.07] bg-black/25 p-3">
                  <p className="text-[10px] font-medium text-white/40">Selamat datang di</p>
                  <p className="mt-0.5 font-display text-lg font-extrabold tracking-tight text-white">
                    {storeName.trim() || "KraiStore"}!
                  </p>
                  <p className="mt-1.5 line-clamp-3 text-[11px] leading-relaxed text-white/45">
                    {heroDescription.trim() || "Deskripsi hero section akan tampil di sini."}
                  </p>
                  <span
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-display text-[11px] font-semibold text-white shadow-lg"
                    style={{
                      background: `linear-gradient(135deg, ${safeColor}, ${safeColor}bb)`,
                      boxShadow: `0 12px 26px -12px ${safeColor}`,
                    }}
                  >
                    Explore Catalog
                    <ArrowUpRight size={12} />
                  </span>
                </div>
              </div>
              <Link
                href="/"
                target="_blank"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand transition hover:text-white"
              >
                Lihat hasil di toko
                <ArrowUpRight size={13} />
              </Link>
            </section>

            <section className="admin-card p-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-brand/10 text-brand">
                  <ShieldCheck size={15} />
                </span>
                <h2 className="font-display text-sm font-semibold tracking-tight text-white">
                  Penyimpanan & Akses
                </h2>
              </div>
              <ul className="mt-3.5 space-y-2.5 text-[11px] leading-relaxed text-white/45">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand" />
                  Data toko (kategori, produk, pengaturan) tersimpan di database
                  Supabase dan terlihat oleh semua pengunjung.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand" />
                  Password admin diperiksa di server melalui ADMIN_PASSWORD dan tidak
                  dikirim ke frontend.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand" />
                  Sesi login memakai cookie HttpOnly bertanda tangan HMAC dan berlaku
                  8 jam.
                </li>
              </ul>
            </section>

            <section className="admin-card p-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-400/10 text-amber-200">
                  <RotateCcw size={15} />
                </span>
                <h2 className="font-display text-sm font-semibold tracking-tight text-white">
                  Kembalikan Data Contoh
                </h2>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-white/45">
                Gunakan bila Anda ingin memulai ulang prototype dengan 5 kategori dan 9
                produk contoh. Semua perubahan Anda akan hilang.
              </p>
              <button
                type="button"
                onClick={() => setResetOpen(true)}
                className="btn-secondary mt-4 w-full px-4 py-2.5 text-xs"
              >
                <RotateCcw size={13} />
                Reset Data Contoh
              </button>
            </section>
          </aside>
        </div>

        <div className="glass-bar sticky bottom-3 z-20 mt-5 flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row sm:items-center sm:justify-between sm:pl-5">
          <p className="flex items-center gap-2 text-xs text-white/40">
            {dirty ? (
              <>
                <Store size={14} className="text-brand" />
                Ada perubahan yang belum disimpan.
              </>
            ) : (
              <>
                <CheckCircle2 size={14} className="text-emerald-300" />
                Pengaturan sudah selaras dengan toko.
              </>
            )}
          </p>
          <button
            type="submit"
            disabled={saving || !dirty}
            className="btn-primary px-5 py-2.5 text-xs"
          >
            {saving ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <Save size={15} />
            )}
            {saving ? "Menyimpan..." : "Simpan Pengaturan"}
          </button>
        </div>
      </form>

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5 text-xs leading-relaxed text-white/40">
        <Info size={15} className="mt-0.5 shrink-0 text-brand" />
        <p>
          Perubahan pada halaman ini hanya tersimpan di browser ini dan belum
          tersinkron ke database server. Untuk produksi, pindahkan penyimpanan ke
          database dan object storage.
        </p>
      </div>

      {resetOpen ? (
        <ConfirmDialog
          title="Reset seluruh data contoh?"
          message="Semua kategori, produk, gambar yang diunggah, dan pengaturan toko akan dikembalikan ke data contoh awal. Tindakan ini tidak dapat dibatalkan."
          confirmLabel="Ya, Reset Data"
          cancelLabel="Batal"
          onConfirm={handleReset}
          onCancel={() => setResetOpen(false)}
        />
      ) : null}

      <Toast notice={notice} onClose={() => setNotice(null)} />
    </div>
  );
}
