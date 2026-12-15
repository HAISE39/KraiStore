import { formatNumber } from "@/lib/format";

export const WHATSAPP_NUMBER = "6285861941092";

export interface WhatsAppOrderDetails {
  productId: string;
  name: string;
  categoryName: string;
  price: number;
}

function cleanText(value: string | undefined | null, fallback: string): string {
  const text = (value ?? "").replace(/\s+/g, " ").trim();
  return text.length > 0 ? text : fallback;
}

function formatOrderPrice(price: number): string {
  const safe = Number.isFinite(price) && price > 0 ? Math.round(price) : 0;
  return `Rp ${formatNumber(safe)}`;
}

export function buildWhatsAppMessage(details: WhatsAppOrderDetails): string {
  const idItem = cleanText(details.productId, "-");
  const namaItem = cleanText(details.name, "Item Digital");
  const katalog = cleanText(details.categoryName, "Item Digital");
  const harga = formatOrderPrice(details.price);

  return [
    "Halo KraiStore! 👋",
    "",
    "Saya ingin melakukan pemesanan item dengan detail berikut:",
    "",
    "━━━━━━━━━━━━━━━━━━",
    "DETAIL PEMESANAN",
    "",
    `ID Item       : ${idItem}`,
    `Nama Item     : ${namaItem}`,
    `Dari Katalog  : ${katalog}`,
    `Harga         : ${harga}`,
    "",
    "━━━━━━━━━━━━━━━━━━",
    "",
    "Mohon informasi lebih lanjut mengenai ketersediaan item tersebut.",
    "",
    "Terima kasih!",
    "KraiStore Customer",
  ].join("\n");
}

export function buildWhatsAppOrderUrl(details: WhatsAppOrderDetails): string {
  const message = buildWhatsAppMessage(details);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
