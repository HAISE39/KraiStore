"use client";

import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Layers, ShieldCheck, Sparkles } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { useStore } from "@/lib/store";

const VALUES = [
  {
    icon: BadgeCheck,
    title: "Kurasi manual",
    description:
      "Setiap item melewati pengecekan sebelum masuk katalog. Tidak ada daftar acak yang memenuhi halaman.",
  },
  {
    icon: Layers,
    title: "Terstruktur",
    description:
      "Kategori, status, dan galeri dikelola rapi agar pengalaman menjelajah terasa jelas sejak awal.",
  },
  {
    icon: ShieldCheck,
    title: "Transparan",
    description:
      "Deskripsi item ditulis lengkap: isi paket, catatan penggunaan, dan hal yang perlu diketahui sebelum memilih.",
  },
  {
    icon: Sparkles,
    title: "Identitas sendiri",
    description:
      "Tampilan gelap dengan aksen ungu yang tenang, dibuat khusus untuk KraiStore, bukan template pasaran.",
  },
];

export function AboutTeaser() {
  const { settings } = useStore();

  return (
    <section className="relative overflow-hidden pb-8 pt-20 sm:pb-10 sm:pt-24 lg:pb-12 lg:pt-28">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute left-0 top-1/4 h-80 w-80 rounded-full bg-brand/[0.08] blur-[110px]" />
      </div>
      <div className="shell">
        <div className="panel relative overflow-hidden p-7 sm:p-10 lg:p-14">
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand/20 blur-3xl"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute -bottom-10 right-6 select-none font-display text-[160px] font-extrabold leading-none tracking-tighter text-white/[0.025] sm:text-[220px]"
            aria-hidden="true"
          >
            K
          </span>

          <div className="relative grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
            <Reveal>
              <span className="eyebrow">
                <span className="h-1 w-1 rounded-full bg-brand" />
                Tentang {settings.storeName}
              </span>
              <h2 className="mt-5 font-display text-3xl font-bold leading-[1.1] tracking-[-0.035em] text-white sm:text-4xl">
                Bukan sekadar daftar item.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-white/55 sm:text-[15px]">
                {settings.description}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-white/45">
                Kami percaya toko item digital tidak harus terasa penuh dan
                membingungkan. KraiStore dirancang seperti vault pribadi: tenang,
                terkurasi, dan mudah dijelajahi di layar apa pun.
              </p>
              <Link
                href="/tentang"
                className="group mt-7 inline-flex items-center gap-2 font-display text-sm font-semibold text-white transition hover:text-brand"
              >
                Kenali KraiStore lebih dekat
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] transition group-hover:border-brand/50 group-hover:bg-brand group-hover:text-white">
                  <ArrowUpRight size={15} />
                </span>
              </Link>
            </Reveal>

            <div className="grid gap-3 sm:grid-cols-2">
              {VALUES.map((value, index) => {
                const Icon = value.icon;
                return (
                  <Reveal key={value.title} delay={index * 80}>
                    <div className="h-full rounded-3xl border border-white/[0.07] bg-white/[0.025] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:bg-white/[0.04]">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-brand/10 text-brand">
                        <Icon size={18} />
                      </span>
                      <h3 className="mt-4 font-display text-base font-semibold text-white">
                        {value.title}
                      </h3>
                      <p className="mt-2 text-[13px] leading-relaxed text-white/50">
                        {value.description}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
