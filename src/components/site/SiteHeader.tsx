"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Brand } from "@/components/Brand";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/format";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog" },
  { href: "/kategori", label: "Kategori" },
  { href: "/redeem", label: "Redeem" },
  { href: "/tentang", label: "Tentang" },
];

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/katalog") {
    return pathname.startsWith("/katalog") || pathname.startsWith("/produk");
  }
  return pathname.startsWith(href);
}

export function SiteHeader() {
  const pathname = usePathname();
  const { settings } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 16);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="shell pt-3 sm:pt-4">
        <div
          className={cn(
            "glass-bar flex h-16 items-center justify-between gap-3 rounded-full pl-4 pr-2 transition-all duration-300 sm:pl-5 sm:pr-3",
            scrolled ? "bg-[#090612]/90 shadow-card" : "bg-[#090612]/60",
          )}
        >
          <Link
            href="/"
            aria-label={`${settings.storeName} — Beranda`}
            className="min-w-0 rounded-full transition-opacity hover:opacity-90"
          >
            <Brand name={settings.storeName} logoUrl={settings.logoUrl} size="sm" />
          </Link>

          <nav className="hidden items-center gap-1 rounded-full border border-white/[0.06] bg-black/20 p-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-full px-4 py-2 font-display text-[13px] font-medium transition-all duration-200",
                    active
                      ? "bg-white/[0.09] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                      : "text-white/55 hover:bg-white/[0.05] hover:text-white",
                  )}
                >
                  {item.label}
                  {active ? (
                    <span className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-brand shadow-glow-sm" />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <Link
              href="/katalog"
              className="hidden items-center gap-1.5 rounded-full bg-white/[0.06] px-4 py-2 font-display text-xs font-semibold text-white/80 transition hover:bg-brand hover:text-white lg:inline-flex"
            >
              Jelajahi Katalog
              <ArrowUpRight size={14} />
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={open}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-white transition hover:bg-white/[0.1] md:hidden"
            >
              <Menu size={19} />
            </button>
          </div>
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-[70] md:hidden" role="dialog" aria-modal="true">
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 h-full w-full bg-black/70 backdrop-blur-sm"
          />
          <aside className="absolute right-0 top-0 flex h-full w-[88%] max-w-[360px] animate-slide-in-right flex-col border-l border-white/10 bg-[#0A0714] px-6 pb-7 pt-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <Brand name={settings.storeName} logoUrl={settings.logoUrl} size="sm" />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup menu"
                className="icon-btn"
              >
                <X size={18} />
              </button>
            </div>

            <nav className="mt-10 flex flex-col">
              {NAV_ITEMS.map((item, index) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "group flex items-center justify-between border-b border-white/[0.07] py-5 font-display text-2xl font-semibold tracking-tight transition-colors",
                      active ? "text-white" : "text-white/55 hover:text-white",
                    )}
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="font-mono text-[10px] font-medium tracking-[0.2em] text-white/30">
                        0{index + 1}
                      </span>
                      {item.label}
                    </span>
                    <span
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full border transition-all",
                        active
                          ? "border-brand/50 bg-brand/20 text-white"
                          : "border-white/10 text-white/40 group-hover:border-white/25 group-hover:text-white",
                      )}
                    >
                      <ArrowUpRight size={15} />
                    </span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto space-y-4">
              <Link
                href="/katalog"
                onClick={() => setOpen(false)}
                className="btn-primary w-full"
              >
                Explore Catalog
                <ArrowUpRight size={16} />
              </Link>
              <div className="flex items-center justify-center px-1">
                <span className="text-[11px] text-white/25">
                  {settings.storeName} © {new Date().getFullYear()}
                </span>
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </header>
  );
}
