"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  Package,
  Settings,
  Ticket,
  TriangleAlert,
  X,
} from "lucide-react";
import { Brand } from "@/components/Brand";
import { cn } from "@/lib/format";
import { useStore } from "@/lib/store";

const NAV_ITEMS = [
  {
    href: "/admin",
    label: "Dashboard",
    caption: "Ringkasan toko",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: "/admin/categories",
    label: "Manage Categories",
    caption: "Kategori katalog",
    icon: FolderKanban,
    exact: false,
  },
  {
    href: "/admin/products",
    label: "Manage Products",
    caption: "Produk & galeri",
    icon: Package,
    exact: false,
  },
  {
    href: "/admin/redeem",
    label: "Redeem Code",
    caption: "Kode klaim pembeli",
    icon: Ticket,
    exact: false,
  },
  {
    href: "/admin/settings",
    label: "Store Settings",
    caption: "Identitas toko",
    icon: Settings,
    exact: false,
  },
];

function isActive(pathname: string, href: string, exact: boolean): boolean {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { settings, storageError } = useStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setDrawerOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      // Tetap arahkan ke halaman login; cookie akan kedaluwarsa dengan sendirinya.
    } finally {
      window.location.href = "/admin/login";
    }
  }

  const activeItem = NAV_ITEMS.find((item) => isActive(pathname, item.href, item.exact));

  function renderSidebar(onNavigate?: () => void) {
    return (
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex items-center justify-between px-1">
          <Link
            href="/admin"
            onClick={onNavigate}
            aria-label="Dashboard admin"
            className="rounded-2xl"
          >
            <Brand name={settings.storeName} logoUrl={settings.logoUrl} size="sm" subtitle="Admin Panel" />
          </Link>
          {onNavigate ? (
            <button type="button" onClick={onNavigate} aria-label="Tutup menu" className="icon-btn h-9 w-9">
              <X size={17} />
            </button>
          ) : null}
        </div>

        <div className="mt-8 px-2">
          <p className="font-display text-[9px] font-semibold uppercase tracking-[0.26em] text-white/30">
            Menu Admin
          </p>
        </div>

        <nav className="mt-3 flex flex-1 flex-col gap-1.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href, item.exact);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group flex items-center gap-3 rounded-2xl border px-3 py-3 transition-all duration-200",
                  active
                    ? "border-brand/40 bg-gradient-to-r from-brand to-brand/70 text-white shadow-glow-sm"
                    : "border-transparent text-white/55 hover:border-white/[0.07] hover:bg-white/[0.045] hover:text-white",
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition",
                    active
                      ? "border-white/20 bg-black/15 text-white"
                      : "border-white/[0.07] bg-white/[0.035] text-white/55 group-hover:text-white",
                  )}
                >
                  <Icon size={17} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-display text-[13px] font-semibold">
                    {item.label}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block truncate text-[10px]",
                      active ? "text-white/70" : "text-white/35",
                    )}
                  >
                    {item.caption}
                  </span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-5 space-y-2.5 border-t border-white/[0.07] pt-5">
          <Link
            href="/"
            onClick={onNavigate}
            className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3 text-xs text-white/55 transition hover:border-white/15 hover:text-white"
          >
            <span className="inline-flex items-center gap-2">
              <ExternalLink size={14} />
              Lihat toko
            </span>
            <span className="text-[10px] text-white/30">Frontend</span>
          </Link>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/20 font-display text-sm font-bold text-brand">
                A
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate font-display text-xs font-semibold text-white">Admin</p>
                <p className="mt-0.5 truncate text-[10px] text-white/35">Sesi terverifikasi</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={loggingOut}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/15 bg-rose-500/[0.08] px-3 py-2.5 font-display text-xs font-semibold text-rose-200 transition hover:border-rose-400/35 hover:bg-rose-500/15 disabled:opacity-50"
            >
              {loggingOut ? (
                <LoaderCircle size={14} className="animate-spin" />
              ) : (
                <LogOut size={14} />
              )}
              {loggingOut ? "Keluar..." : "Logout"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#07050D]">
      <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(76,29,149,0.3),_transparent_48%),radial-gradient(ellipse_at_bottom_right,_rgba(139,92,246,0.12),_transparent_50%)]" />
        <div className="bg-grid fade-mask-b absolute inset-x-0 top-0 h-[420px] opacity-30" />
      </div>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] border-r border-white/[0.07] bg-[#090612]/85 p-5 backdrop-blur-xl lg:block">
        {renderSidebar()}
      </aside>

      <div className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#090612]/85 backdrop-blur-xl lg:hidden">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Buka menu admin"
            className="icon-btn"
          >
            <Menu size={18} />
          </button>
          <span className="min-w-0 truncate font-display text-sm font-semibold text-white">
            {activeItem?.label ?? "Admin Panel"}
          </span>
          <Link href="/" aria-label="Lihat toko" className="icon-btn">
            <ExternalLink size={16} />
          </Link>
        </div>
      </div>

      {drawerOpen ? (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true">
          <button
            type="button"
            aria-label="Tutup menu admin"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 h-full w-full bg-black/75 backdrop-blur-sm"
          />
          <aside className="absolute right-0 top-0 h-full w-[86%] max-w-[320px] animate-slide-in-right border-l border-white/10 bg-[#0A0714] p-5 shadow-2xl">
            {renderSidebar(() => setDrawerOpen(false))}
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-[272px]">
        <main className="mx-auto w-full max-w-[1220px] px-4 pb-16 pt-5 sm:px-6 lg:px-10 lg:pt-9">
          {storageError ? (
            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-400/25 bg-amber-400/[0.08] px-4 py-3.5 text-sm text-amber-100">
              <TriangleAlert size={17} className="mt-0.5 shrink-0 text-amber-300" />
              <p className="leading-relaxed">{storageError}</p>
            </div>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  );
}
