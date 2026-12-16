import Link from "next/link";
import { BRAND } from "@/lib/brand";

export function Logo({ href = "/", light = false, sub = true }: { href?: string; light?: boolean; sub?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.svg" alt="" className="h-9 w-9" />
      <span className="leading-tight">
        <span className={`font-display block text-lg font-bold tracking-tight ${light ? "text-white" : "text-brand"}`}>{BRAND.shortName}</span>
        {sub && <span className={`block text-[11px] font-medium tracking-wide uppercase ${light ? "text-white/70" : "text-accent"}`}>{BRAND.product}</span>}
      </span>
    </Link>
  );
}
