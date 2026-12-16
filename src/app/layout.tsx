import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Lexicon IELTS Mock Platform",
  description: "Timed IELTS-style practice tests for Listening, Reading, Writing and Speaking.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-screen font-sans antialiased`}>
        <header className="bg-brand text-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <span className="grid h-8 w-8 place-items-center rounded-md bg-accent text-sm">L</span>
              Lexicon <span className="font-normal opacity-80">IELTS Mock</span>
            </Link>
            <nav className="flex gap-5 text-sm">
              <Link href="/tests" className="hover:underline">Tests</Link>
              <Link href="/results" className="hover:underline">My results</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="mt-16 border-t border-slate-200 py-6 text-center text-xs text-slate-500">
          Lexicon IELTS Mock Platform. Practice material only; band scores are estimates.
        </footer>
      </body>
    </html>
  );
}
