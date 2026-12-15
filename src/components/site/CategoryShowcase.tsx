"use client";

import Link from "next/link";
import { ArrowUpRight, LayoutGrid } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { getCategoryIcon } from "@/lib/icons";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/format";

interface CategoryShowcaseProps {
  showHeading?: boolean;
}

function CategorySkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[188px]">
      <div className="min-h-[270px] animate-pulse rounded-3xl border border-white/[0.06] bg-white/[0.035] sm:col-span-2 lg:row-span-2" />
      {[0, 1, 2, 3].map((item) => (
        <div
          key={item}
          className="min-h-[180px] animate-pulse rounded-3xl border border-white/[0.06] bg-white/[0.03]"
        />
      ))}
    </div>
  );
}

export function CategoryShowcase({ showHeading = true }: CategoryShowcaseProps) {
  const { categories, products, ready } = useStore();

  const activeProducts = products.filter((product) => product.status === "active");
  const countByCategory = (categoryId: string) =>
    activeProducts.filter((product) => product.categoryId === categoryId).length;

  return (
    <section id="kategori" className="relative py-20 sm:py-24 lg:py-28">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-brand/[0.09] blur-[120px]" />
      </div>

      <div className="shell">
        {showHeading ? (
          <Reveal className="mb-10 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <span className="eyebrow">
                <span className="h-1 w-1 rounded-full bg-brand" />
                Kategori
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold leading-[1.1] tracking-[-0.035em] text-white sm:text-4xl lg:text-[44px]">
                Pilih jalur koleksimu.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/50 sm:text-[15px]">
                Setiap kategori disusun agar Anda lebih cepat menemukan item yang
                sesuai dengan kebutuhan bermain.
              </p>
            </div>
            <Link
              href="/katalog"
              className="group inline-flex shrink-0 items-center gap-2 self-start font-display text-sm font-semibold text-white/65 transition hover:text-white sm:self-auto"
            >
              Lihat semua item
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] transition group-hover:border-brand/50 group-hover:bg-brand group-hover:text-white">
                <ArrowUpRight size={15} />
              </span>
            </Link>
          </Reveal>
        ) : null}

        {!ready ? (
          <CategorySkeleton />
        ) : categories.length === 0 ? (
          <div className="panel flex flex-col items-center justify-center px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-brand">
              <LayoutGrid size={24} />
            </span>
            <h3 className="mt-5 font-display text-xl font-semibold text-white">
              Belum ada kategori
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/50">
              Kategori yang ditambahkan admin akan tampil di bagian ini.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:auto-rows-[188px] lg:grid-cols-4">
            {categories.map((category, index) => {
              const Icon = getCategoryIcon(category.icon);
              const count = countByCategory(category.id);
              const featured = index === 0;

              return (
                <Reveal
                  key={category.id}
                  delay={Math.min(index * 70, 350)}
                  className={cn(
                    featured && "sm:col-span-2 lg:row-span-2",
                    "h-full",
                  )}
                >
                  <Link
                    href={`/katalog?kategori=${encodeURIComponent(category.slug)}`}
                    className={cn(
                      "group relative flex h-full min-h-[182px] flex-col justify-between overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E0A1B] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-glow",
                      featured && "min-h-[280px] p-7 sm:min-h-[300px] sm:p-8",
                    )}
                  >
                    {category.iconImage ? (
                      <>
                        <img
                          src={category.iconImage}
                          alt=""
                          className="absolute inset-0 h-full w-full object-cover opacity-45 transition duration-700 group-hover:scale-105 group-hover:opacity-60"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#090612] via-[#090612]/70 to-[#090612]/20" />
                      </>
                    ) : (
                      <>
                        <div
                          className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-brand/20 blur-3xl transition-all duration-500 group-hover:bg-brand/35"
                          aria-hidden="true"
                        />
                        <div
                          className="pointer-events-none absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-fuchsia-600/10 blur-3xl"
                          aria-hidden="true"
                        />
                        <div
                          className="bg-dots pointer-events-none absolute right-0 top-0 h-32 w-32 opacity-[0.12] [mask-image:radial-gradient(circle_at_top_right,black,transparent_72%)]"
                          aria-hidden="true"
                        />
                      </>
                    )}

                    <span
                      className="pointer-events-none absolute right-4 top-2 select-none font-display text-[68px] font-extrabold leading-none tracking-tighter text-white/[0.045] sm:text-[86px]"
                      aria-hidden="true"
                    >
                      0{index + 1}
                    </span>

                    <div className="relative flex items-start justify-between gap-4">
                      <span
                        className={cn(
                          "flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.14] to-white/[0.03] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-300 group-hover:border-brand/50 group-hover:bg-brand group-hover:shadow-glow-sm",
                          featured && "h-14 w-14 rounded-[18px] sm:h-16 sm:w-16",
                        )}
                      >
                        <Icon size={featured ? 26 : 21} strokeWidth={1.8} />
                      </span>

                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-black/20 text-white/50 backdrop-blur transition-all duration-300 group-hover:border-brand/50 group-hover:bg-brand group-hover:text-white">
                        <ArrowUpRight
                          size={16}
                          className="transition-transform duration-300 group-hover:rotate-45"
                        />
                      </span>
                    </div>

                    <div className="relative mt-6">
                      <h3
                        className={cn(
                          "font-display font-bold tracking-[-0.02em] text-white",
                          featured ? "text-2xl sm:text-[32px]" : "text-xl",
                        )}
                      >
                        {category.name}
                      </h3>
                      <p
                        className={cn(
                          "mt-2 max-w-md text-[13px] leading-relaxed text-white/55",
                          featured ? "line-clamp-3 sm:text-sm" : "line-clamp-2",
                        )}
                      >
                        {category.description || "Kategori item digital pilihan KraiStore."}
                      </p>
                      <div className="mt-4 flex items-center gap-2">
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            count > 0 ? "bg-brand" : "bg-white/25",
                          )}
                        />
                        <span className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
                          {count} item tersedia
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
