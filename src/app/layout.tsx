import type { Metadata, Viewport } from "next";
import { Manrope, Sora } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { CustomerHelper } from "@/components/site/CustomerHelper";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "KraiStore — Premium Digital Gaming Items",
    template: "%s — KraiStore",
  },
  description:
    "KraiStore adalah toko digital gaming pilihan untuk item, akun, currency, equipment, dan kebutuhan game lainnya.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#07050D",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${sora.variable} ${manrope.variable}`}>
      <body>
        <StoreProvider>
          {children}
          <CustomerHelper />
        </StoreProvider>
      </body>
    </html>
  );
}
