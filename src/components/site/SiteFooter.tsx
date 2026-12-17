"use client";

import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { Brand } from "@/components/Brand";
import { useStore } from "@/lib/store";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog" },
  { href: "/kategori", label: "Kategori" },
  { href: "/redeem", label: "Redeem" },
  { href: "/tentang", label: "Tentang" },
];

export function SiteFooter() {
  const { settings, categories, ready } = useStore();
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-10 overflow-hidden border-t border-white/[0.07] pb-8 pt-16 sm:mt-14">
      <div
        className="glow-orb -top-24 left-1/2 h-72 w-[560px] -translate-x-1/2 opacity-50"
        aria-hidden="true"
      />
      <div className="shell relative">
        <div className="panel relative mb-14 overflow-hidden p-7 sm:p-10">
          <div
            className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-brand/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-fuchsia-500/10 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <span className="eyebrow">
                <Sparkles size={12} className="text-brand" />
                Siap mulai?
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-white sm:text-3xl lg:text-[34px]">
                Temukan item yang cocok untuk gaya bermainmu.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/55">
                Jelajahi katalog {settings.storeName} dan temukan koleksi pilihan
                yang sudah dikurasi untukmu.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
              <Link href="/katalog" className="btn-primary">
                Jelajahi Katalog
                <ArrowUpRight size={16} />
              </Link>
              <Link href="/kategori" className="btn-secondary">
                Lihat Kategori
              </Link>
            </div>
          </div>
        </div>

        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr]">
          <div className="max-w-sm">
            <Brand
              name={settings.storeName}
              logoUrl={settings.logoUrl}
              subtitle="Digital Gaming Store"
            />
            <p className="mt-5 text-sm leading-relaxed text-white/50">
              {settings.description}
            </p>
          </div>

          <div>
            <h3 className="font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-white/40">
              Navigasi
            </h3>
            <ul className="mt-4 space-y-2.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="link-muted">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-white/40">
              Kategori
            </h3>
            <ul className="mt-4 space-y-2.5">
              {ready && categories.length > 0 ? (
                categories.slice(0, 6).map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/katalog?kategori=${category.slug}`}
                      className="link-muted"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li className="text-sm text-white/35">Belum ada kategori.</li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/[0.07] pt-6 text-xs leading-relaxed text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.storeName}. Semua hak dilindungi.
          </p>
          <p>
            Prototipe toko digital — perubahan katalog tersimpan di browser ini.
          </p>
        </div>
      </div>
    </footer>
  );
}
