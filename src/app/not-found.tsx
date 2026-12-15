import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export default function NotFound() {
  return (
    <div className="relative min-h-screen">
      <SiteHeader />
      <main className="relative overflow-hidden pb-16 pt-36 sm:pt-44">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(76,29,149,0.32),_transparent_56%)]" />
          <div className="bg-grid fade-mask-b absolute inset-x-0 top-0 h-[460px] opacity-40" />
        </div>
        <div className="shell">
          <div className="panel mx-auto flex max-w-2xl flex-col items-center px-6 py-14 text-center sm:px-12 sm:py-16">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-brand/10 text-brand">
              <SearchX size={28} />
            </span>
            <p className="mt-6 font-display text-[11px] font-semibold uppercase tracking-[0.26em] text-brand">
              404 · Halaman tidak ditemukan
            </p>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.035em] text-white sm:text-4xl">
              Sepertinya Anda tersesat di luar vault.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/50">
              Alamat yang Anda buka tidak tersedia atau sudah dipindahkan. Kembali ke
              beranda atau jelajahi katalog item KraiStore.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/" className="btn-primary">
                <ArrowLeft size={16} />
                Kembali ke Beranda
              </Link>
              <Link href="/katalog" className="btn-secondary">
                Buka Katalog
              </Link>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
