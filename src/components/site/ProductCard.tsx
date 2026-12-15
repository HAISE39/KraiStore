"use client";

import Link from "next/link";
import { ArrowUpRight, ImageOff, MessageCircle } from "lucide-react";
import { cn, formatRupiah } from "@/lib/format";
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp";
import type { Category, Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
  category?: Category;
  preview?: boolean;
  className?: string;
}

export function ProductCard({ product, category, preview = false, className }: ProductCardProps) {
  const href = `/produk/${product.slug}`;
  const block = (event: React.MouseEvent) => {
    if (preview) event.preventDefault();
  };
  const orderUrl = buildWhatsAppOrderUrl({
    productId: product.productId,
    name: product.name,
    categoryName: category?.name ?? "",
    price: product.price,
  });

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[26px] border border-white/[0.08] bg-gradient-to-b from-white/[0.06] to-white/[0.02] shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-brand/40 hover:shadow-glow",
        className,
      )}
    >
      <Link
        href={href}
        onClick={block}
        tabIndex={preview ? -1 : undefined}
        aria-label={`Lihat detail ${product.name}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#0C0818]"
      >
        {product.mainImage ? (
          <img
            src={product.mainImage}
            alt={product.name}
            loading="lazy"
            draggable={false}
            className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
        ) : (
          <span className="flex h-full w-full flex-col items-center justify-center gap-2 text-white/25">
            <ImageOff size={26} />
            <span className="text-[11px]">Gambar belum tersedia</span>
          </span>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0716]/80 via-transparent to-black/10" />
        <span className="absolute left-3.5 top-3.5 inline-flex max-w-[75%] items-center gap-1.5 truncate rounded-full border border-white/15 bg-black/45 px-3 py-1.5 font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-white/85 backdrop-blur-md">
          <span className="h-1 w-1 shrink-0 rounded-full bg-brand" />
          <span className="truncate">{category?.name ?? "Item Digital"}</span>
        </span>
        <span className="glass-bar absolute right-3.5 top-3.5 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight size={15} />
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link
          href={href}
          onClick={block}
          tabIndex={preview ? -1 : undefined}
          className="font-display text-[17px] font-bold leading-snug tracking-[-0.015em] text-white transition-colors group-hover:text-white"
        >
          <span className="line-clamp-2">{product.name}</span>
        </Link>
        <p className="mt-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-brand/80">
          {product.productId}
        </p>
        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-white/50">
          {product.shortDescription}
        </p>

        <div className="mt-5 border-t border-white/[0.07] pt-4">
          <div className="flex flex-wrap items-end justify-between gap-x-2 gap-y-2">
            <div className="shrink-0">
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/35">
                Harga
              </p>
              <p className="mt-0.5 whitespace-nowrap font-display text-[18px] font-bold tracking-[-0.02em] text-white">
                {formatRupiah(product.price)}
              </p>
            </div>
            <Link
              href={href}
              onClick={block}
              tabIndex={preview ? -1 : undefined}
              className="mb-0.5 inline-flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/[0.045] px-3 py-2 font-display text-[11px] font-semibold text-white/80 transition-all duration-300 hover:border-brand/50 hover:bg-brand hover:text-white group-hover:border-brand/40"
            >
              View Details
              <ArrowUpRight size={13} />
            </Link>
          </div>
          {preview ? (
            <span className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-brand px-3 py-2.5 font-display text-xs font-semibold text-white opacity-80">
              <MessageCircle size={14} className="shrink-0" />
              Pesan Sekarang
            </span>
          ) : (
            <a
              href={orderUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Pesan ${product.name} (${product.productId}) via WhatsApp`}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-brand px-3 py-2.5 font-display text-xs font-semibold text-white shadow-glow-sm transition-all duration-300 hover:brightness-110"
            >
              <MessageCircle size={14} className="shrink-0" />
              Pesan Sekarang
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
