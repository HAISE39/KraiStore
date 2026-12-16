import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Layers, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { AboutTeaser } from "@/components/site/AboutTeaser";
import { PageIntro } from "@/components/site/PageIntro";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export const metadata: Metadata = {
  title: "Tentang",
  description:
    "Kenali KraiStore: toko digital gaming dengan kurasi item yang rapi, tampilan premium, dan pengalaman menjelajah yang jelas.",
};

const STEPS = [
  {
    number: "01",
    icon: Layers,
    title: "Pilih kategori",
    description:
      "Mulai dari kategori yang paling dekat dengan kebutuhanmu, atau langsung buka katalog lengkap.",
  },
  {
    number: "02",
    icon: BadgeCheck,
    title: "Periksa detail & galeri",
    description:
      "Setiap halaman item menampilkan deskripsi lengkap, harga, gambar utama, dan galeri preview yang dapat digeser.",
  },
  {
    number: "03",
    icon: MessageCircle,
    title: "Pesan lewat WhatsApp",
    description:
      "Tekan Pesan Sekarang pada kartu atau halaman detail. WhatsApp terbuka dengan ID, nama, kategori, dan harga item yang sudah terisi.",
  },
];

const NOTE_ITEMS = [
  "Katalog dan pengaturan toko dapat dikelola lewat admin panel.",
  "Perubahan admin tersimpan di database dan langsung terlihat oleh semua pengunjung.",
  "Checkout, pembayaran, dan pengiriman otomatis belum termasuk pada tahap prototipe ini.",
];

export default function TentangPage() {
  return (
    <div className="relative min-h-screen">
      <SiteHeader />
      <main>
        <PageIntro
          eyebrow="Tentang KraiStore"
          title={
            <>
              Vault item digital dengan <span className="text-gradient">identitas sendiri.</span>
            </>
          }
          description="KraiStore adalah toko digital gaming yang berfokus pada kurasi item. Kami ingin pengalaman mencari item terasa tenang, jelas, dan premium, bukan seperti pasar yang ramai."
        />

        <section className="shell overflow-hidden pb-4">
          <div className="grid items-center gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
            <div className="panel p-7 sm:p-10">
              <span className="eyebrow">
                <Sparkles size={12} className="text-brand" />
                Cerita kami
              </span>
              <h2 className="mt-5 font-display text-2xl font-bold leading-[1.15] tracking-[-0.03em] text-white sm:text-[32px]">
                Sedikit item, dipilih dengan sengaja.
              </h2>
              <div className="mt-5 space-y-4 text-sm leading-7 text-white/55 sm:text-[15px]">
                <p>
                  KraiStore lahir dari ide sederhana: toko item game tidak harus
                  terasa penuh dan membingungkan. Kami memilih pendekatan yang lebih
                  tenang — setiap item memiliki kategori yang jelas, deskripsi yang
                  jujur, dan galeri gambar yang membantu Anda memahami apa yang
                  dilihat.
                </p>
                <p>
                  Palet gelap dengan aksen ungu yang lembut menjadi bahasa visual
                  kami. Fokusnya bukan pada efek berlebihan, melainkan pada
                  keterbacaan, ritme, dan detail kecil yang membuat menjelajah terasa
                  nyaman di layar mana pun.
                </p>
                <p>
                  Halaman ini adalah tahap prototipe. Struktur data, autentikasi
                  admin, dan pengelolaan galeri sudah disiapkan agar KraiStore dapat
                  tumbuh menjadi platform penjualan digital yang sesungguhnya.
                </p>
              </div>
              <Link href="/katalog" className="btn-primary mt-7">
                Explore Catalog
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="relative">
              <div
                className="pointer-events-none absolute -inset-6 -z-10 rounded-[3rem] bg-brand/15 blur-3xl"
                aria-hidden="true"
              />
              <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0B0716] shadow-card">
                <img
                  src="/images/hero-art.webp"
                  alt="Visual koleksi KraiStore"
                  className="aspect-square w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080510] via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-6">
                  <div>
                    <p className="font-display text-[10px] font-semibold uppercase tracking-[0.24em] text-brand">
                      Krai Vault
                    </p>
                    <p className="mt-1 font-display text-xl font-bold tracking-tight text-white">
                      Kurasi premium, tanpa kebisingan.
                    </p>
                  </div>
                  <span className="chip border-white/10 bg-black/40 text-white/65">
                    <ShieldCheck size={12} className="text-brand" />
                    Prototype 2026
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="shell py-16 sm:py-20">
          <div className="mb-8 max-w-2xl">
            <span className="eyebrow">
              <span className="h-1 w-1 rounded-full bg-brand" />
              Cara menjelajah
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold leading-tight tracking-[-0.03em] text-white sm:text-4xl">
              Tiga langkah sederhana.
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.number}
                  className="group relative overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/35 sm:p-7"
                >
                  <span
                    className="pointer-events-none absolute right-4 top-2 select-none font-display text-6xl font-extrabold tracking-tighter text-white/[0.05]"
                    aria-hidden="true"
                  >
                    {step.number}
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-brand/10 text-brand transition-all duration-300 group-hover:bg-brand group-hover:text-white">
                    <Icon size={19} />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/50">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="shell pb-2">
          <div className="panel flex flex-col gap-6 overflow-hidden p-7 sm:p-9 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-md">
              <span className="eyebrow">Catatan prototipe</span>
              <h2 className="mt-4 font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-white">
                Jujur tentang tahap saat ini.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/50">
                Perubahan katalog dan pengaturan toko disimpan di database
                Supabase, sehingga semua pengunjung melihat data yang sama.
              </p>
            </div>
            <ul className="max-w-xl space-y-3">
              {NOTE_ITEMS.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-white/60">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <AboutTeaser />
      </main>
      <SiteFooter />
    </div>
  );
}
