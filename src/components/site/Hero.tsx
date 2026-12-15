"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  ChevronDown,
  Layers,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { formatNumber } from "@/lib/format";

const MARQUEE_ITEMS = [
  "Game Items",
  "Account",
  "Currency",
  "Equipment",
  "Others",
  "Kurasi Premium",
  "Digital Delivery",
];

export function Hero() {
  const { settings, products, categories, ready } = useStore();
  const activeCount = products.filter((product) => product.status === "active").length;
  const categoryCount = categories.length;

  return (
    <section id="beranda" className="relative overflow-hidden pb-0 pt-28 sm:pt-32 lg:pt-40">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(76,29,149,0.38),_transparent_58%),radial-gradient(ellipse_at_80%_45%,_rgba(139,92,246,0.16),_transparent_52%),linear-gradient(180deg,#0B0716_0%,#07050D_62%,#07050D_100%)]" />
        <div className="bg-grid fade-mask-b absolute inset-x-0 top-0 h-[640px] opacity-60 [mask-image:linear-gradient(to_bottom,black_20%,transparent_95%)]" />
        <div className="absolute -left-40 top-24 h-[420px] w-[420px] rounded-full bg-brand/20 blur-[120px] animate-pulse-glow" />
        <div className="absolute right-[-10%] top-[8%] h-[520px] w-[520px] rounded-full bg-fuchsia-600/10 blur-[130px]" />
        <div className="noise-overlay absolute inset-0" />
        <span className="absolute -right-6 top-24 hidden select-none font-display text-[19vw] font-extrabold leading-none tracking-[-0.08em] text-white/[0.022] lg:block">
          KRAI
        </span>
      </div>

      <div className="shell">
        <div className="grid items-center gap-12 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10">
          {/* Copy */}
          <div className="relative z-10 max-w-2xl">
            <div className="animate-fade-up" style={{ animationDelay: "60ms" }}>
              <span className="eyebrow">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
                </span>
                Premium Digital Gaming Marketplace
              </span>
            </div>

            <h1
              className="mt-6 animate-fade-up font-display text-[42px] font-extrabold leading-[1.02] tracking-[-0.045em] text-white sm:text-6xl lg:text-[70px] xl:text-[78px]"
              style={{ animationDelay: "140ms" }}
            >
              <span className="mb-2 block font-display text-base font-medium tracking-[-0.01em] text-white/45 sm:text-lg lg:text-xl">
                Selamat datang di
              </span>
              <span className="text-gradient block">{settings.storeName}!</span>
            </h1>

            <p
              className="mt-6 max-w-xl animate-fade-up text-[15px] leading-relaxed text-white/60 sm:text-base sm:leading-8"
              style={{ animationDelay: "220ms" }}
            >
              {settings.heroDescription}
            </p>

            <div
              className="mt-8 flex animate-fade-up flex-col gap-3 sm:flex-row sm:items-center"
              style={{ animationDelay: "300ms" }}
            >
              <Link href="/katalog" className="btn-primary px-6 py-3.5">
                Explore Catalog
                <ArrowUpRight size={17} />
              </Link>
              <Link href="/kategori" className="btn-secondary px-6 py-3.5">
                <Layers size={16} />
                Lihat Kategori
              </Link>
            </div>

            <div
              className="mt-10 grid max-w-lg animate-fade-up grid-cols-3 gap-3 sm:gap-5"
              style={{ animationDelay: "380ms" }}
            >
              <div className="border-l border-white/10 pl-4">
                <p className="font-display text-2xl font-bold text-white sm:text-[28px]">
                  {ready ? `${formatNumber(activeCount)}` : "—"}
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-white/40">
                  Item aktif
                </p>
              </div>
              <div className="border-l border-white/10 pl-4">
                <p className="font-display text-2xl font-bold text-white sm:text-[28px]">
                  {ready ? `${formatNumber(categoryCount)}` : "—"}
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-white/40">
                  Kategori
                </p>
              </div>
              <div className="border-l border-white/10 pl-4">
                <p className="font-display text-2xl font-bold text-white sm:text-[28px]">
                  100%
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-white/40">
                  Digital
                </p>
              </div>
            </div>

            <div
              className="mt-8 hidden animate-fade-up items-center gap-2 text-xs text-white/35 sm:flex"
              style={{ animationDelay: "460ms" }}
            >
              <ChevronDown size={14} className="animate-bounce" />
              Gulir untuk melihat kategori dan katalog pilihan
            </div>
          </div>

          {/* Visual */}
          <div
            className="relative mx-auto h-[360px] w-full max-w-[540px] animate-fade-in sm:h-[460px] lg:h-[560px]"
            style={{ animationDelay: "180ms" }}
          >
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
              <div className="h-[78%] w-[78%] rounded-full bg-brand/25 blur-[70px]" />
              <div className="absolute h-[92%] w-[92%] rounded-full border border-white/[0.07]" />
              <div className="absolute h-[76%] w-[76%] rotate-45 rounded-[3rem] border border-brand/20" />
              <div className="absolute inset-[6%] animate-spin-slow rounded-full border border-dashed border-white/[0.12]">
                <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand shadow-glow-sm" />
                <span className="absolute bottom-[8%] right-[13%] h-1.5 w-1.5 rounded-full bg-fuchsia-300/80" />
              </div>
              <span className="absolute left-[2%] top-[18%] font-display text-5xl font-bold text-brand/50">+</span>
              <span className="absolute bottom-[14%] right-[4%] font-display text-3xl font-bold text-white/20">✦</span>
            </div>

            <div className="absolute left-1/2 top-1/2 w-[82%] max-w-[420px] -translate-x-1/2 -translate-y-1/2 lg:rotate-[2.5deg] lg:transition-transform lg:duration-500 lg:hover:rotate-0">
              <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0B0716] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.95),0_0_70px_-24px_rgba(139,92,246,0.55)]">
                <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3.5">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-brand/80" />
                    <span className="h-2 w-2 rounded-full bg-white/15" />
                    <span className="h-2 w-2 rounded-full bg-white/15" />
                  </span>
                  <span className="font-display text-[9px] font-semibold uppercase tracking-[0.26em] text-white/35">
                    Krai Vault · 01
                  </span>
                </div>
                <div className="relative aspect-square overflow-hidden">
                  <img
                    src="/images/hero-art.webp"
                    alt="Controller gaming kristal ungu khas KraiStore"
                    width={1000}
                    height={1000}
                    className="h-full w-full scale-[1.04] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0716] via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                    <div>
                      <p className="font-display text-[10px] font-semibold uppercase tracking-[0.24em] text-brand">
                        Featured Collection
                      </p>
                      <p className="mt-1 font-display text-lg font-bold tracking-tight text-white">
                        Koleksi Aether
                      </p>
                    </div>
                    <span className="rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-white/60 backdrop-blur">
                      2026
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-bar absolute left-0 top-6 flex animate-float items-center gap-2.5 rounded-2xl px-3.5 py-3 sm:left-1 lg:top-12">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand/20 text-brand">
                <BadgeCheck size={16} />
              </span>
              <div className="leading-tight">
                <p className="font-display text-[11px] font-semibold text-white">Kurasi manual</p>
                <p className="mt-0.5 text-[10px] text-white/45">Dipilih, bukan asal muat</p>
              </div>
            </div>

            <div
              className="glass-bar absolute bottom-3 right-0 flex animate-float items-center gap-2.5 rounded-2xl px-3.5 py-3 sm:right-1 sm:bottom-8"
              style={{ animationDelay: "1.4s" }}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-fuchsia-400/15 text-fuchsia-200">
                <Sparkles size={15} />
              </span>
              <div className="leading-tight">
                <p className="font-display text-[11px] font-semibold text-white">
                  {ready ? `${activeCount} item aktif` : "Koleksi aktif"}
                </p>
                <p className="mt-0.5 text-[10px] text-white/45">Siap dijelajahi</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Marquee */}
      <div className="relative mt-14 border-y border-white/[0.06] bg-white/[0.015] py-4 sm:mt-20">
        <div className="fade-mask-x flex overflow-hidden">
          <div className="marquee-track flex shrink-0 items-center gap-8 pr-8">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(
              (item, index) => (
                <span
                  key={`${item}-${index}`}
                  className="flex items-center gap-8 whitespace-nowrap font-display text-[11px] font-semibold uppercase tracking-[0.28em] text-white/35"
                >
                  {item}
                  <span className="text-brand/70">✦</span>
                </span>
              ),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
