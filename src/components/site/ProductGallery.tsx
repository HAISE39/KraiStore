"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";
import { cn } from "@/lib/format";

interface ProductGalleryProps {
  images: string[];
  name: string;
}

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const cleanImages = useMemo(() => images.filter(Boolean), [images]);
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const count = cleanImages.length;

  useEffect(() => {
    setActiveIndex((current) => Math.min(current, Math.max(0, count - 1)));
  }, [count]);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const activeThumb = strip.querySelector<HTMLElement>('[data-active="true"]');
    activeThumb?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [activeIndex]);

  function goTo(index: number) {
    if (count === 0) return;
    setActiveIndex(((index % count) + count) % count);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeIndex - 1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeIndex + 1);
    }
  }

  if (count === 0) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-[28px] border border-white/10 bg-[#0C0818] text-white/30">
        <ImageOff size={28} />
        <span className="text-xs">Galeri gambar belum tersedia</span>
      </div>
    );
  }

  const current = activeIndex + 1;
  const progress = (current / count) * 100;

  return (
    <div className="min-w-0 space-y-4">
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label={`Galeri gambar ${name}`}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          if (touchStartX.current === null) return;
          const delta = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(delta) < 44 || count <= 1) return;
          goTo(delta < 0 ? activeIndex + 1 : activeIndex - 1);
        }}
        className="group relative aspect-[4/3] w-full touch-pan-y select-none overflow-hidden rounded-[26px] border border-white/10 bg-[#0C0818] shadow-[0_30px_80px_-36px_rgba(0,0,0,0.95)] sm:rounded-[30px]"
        style={{ touchAction: "pan-y" }}
      >
        {cleanImages.map((src, index) => (
          <img
            key={`${src.slice(-24)}-${index}`}
            src={src}
            alt={`${name} — gambar ${index + 1} dari ${count}`}
            draggable={false}
            loading={index === 0 ? "eager" : "lazy"}
            aria-hidden={index !== activeIndex}
            className={cn(
              "pointer-events-none absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              index === activeIndex ? "scale-100 opacity-100" : "scale-[1.035] opacity-0",
            )}
          />
        ))}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080510]/65 via-transparent to-black/15" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/[0.06]">
          <div
            className="h-full bg-brand transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        {count > 1 ? (
          <>
            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              aria-label="Gambar sebelumnya"
              className="glass-bar absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-white transition-all hover:bg-brand sm:left-4 sm:h-11 sm:w-11 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <ChevronLeft size={19} />
            </button>
            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              aria-label="Gambar berikutnya"
              className="glass-bar absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-white transition-all hover:bg-brand sm:right-4 sm:h-11 sm:w-11 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <ChevronRight size={19} />
            </button>
          </>
        ) : null}

        <div className="glass-bar absolute left-4 top-4 z-10 rounded-full px-3 py-1.5 font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80">
          {activeIndex === 0 ? "Gambar Utama" : "Preview"}
        </div>
        <div
          className="glass-bar absolute bottom-4 right-4 z-10 rounded-full px-3 py-1.5 font-display text-[11px] font-semibold tabular-nums text-white/85"
          aria-live="polite"
        >
          {String(current).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </div>
      </div>

      {count > 1 ? (
        <>
          <div
            ref={stripRef}
            className="flex gap-2.5 overflow-x-auto px-0.5 py-1 scrollbar-none sm:gap-3"
            aria-label="Pilih gambar galeri"
          >
            {cleanImages.map((src, index) => {
              const active = index === activeIndex;
              return (
                <button
                  key={`thumb-${src.slice(-24)}-${index}`}
                  type="button"
                  data-active={active}
                  onClick={() => goTo(index)}
                  aria-label={`Tampilkan gambar ${index + 1}${index === 0 ? " (utama)" : ""}`}
                  aria-current={active}
                  className={cn(
                    "group relative h-[68px] w-[92px] shrink-0 overflow-hidden rounded-2xl border-2 bg-[#0C0818] transition-all duration-300 sm:h-[84px] sm:w-[116px]",
                    active
                      ? "border-brand shadow-glow-sm"
                      : "border-white/[0.08] opacity-55 hover:border-white/25 hover:opacity-100",
                  )}
                >
                  <img
                    src={src}
                    alt=""
                    loading="lazy"
                    draggable={false}
                    className={cn(
                      "h-full w-full object-cover transition-transform duration-500",
                      active ? "scale-100" : "scale-[1.02] group-hover:scale-105",
                    )}
                  />
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-black/65 px-1.5 py-0.5 font-display text-[8px] font-semibold uppercase tracking-[0.12em] text-white/85 backdrop-blur">
                    {index === 0 ? "Utama" : `0${index + 1}`}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="flex items-center gap-2 text-[11px] text-white/35">
            <span className="hidden sm:inline">Gunakan tombol panah atau geser gambar untuk berpindah.</span>
            <span className="sm:hidden">Geser gambar ke kiri atau kanan untuk berpindah.</span>
          </p>
        </>
      ) : null}
    </div>
  );
}
