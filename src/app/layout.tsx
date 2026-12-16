import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: `${BRAND.shortName} ${BRAND.product}`, template: `%s | ${BRAND.shortName}` },
  description: BRAND.tagline,
  icons: { icon: "/logo.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${poppins.variable} min-h-screen font-sans antialiased`}>{children}</body>
    </html>
  );
}
