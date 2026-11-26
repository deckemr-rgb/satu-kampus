import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { brand } from "@/config/brand";
import "./globals.css";
import "./dasbor.css";

export const metadata: Metadata = {
  title: { default: brand.nama, template: `%s · ${brand.nama}` },
  description: brand.tagline,
  icons: { icon: brand.logo },
};
export default function RootLayout({ children }: { children: ReactNode }) {
  const tokens = {
    "--nav": brand.warna.biru,
    "--gold": brand.warna.emas,
  } as CSSProperties;
  return (
    <html lang="id" style={tokens}>
      <body>{children}</body>
    </html>
  );
}
