"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function PortalNav({ items }: { items: { href: string; label: string; icon: string }[] }) {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto px-3 md:flex-col">
      {items.map((it) => {
        const active = it.href === path || (it.href.split("/").length > 2 && path.startsWith(it.href));
        return (
          <Link key={it.href} href={it.href} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm whitespace-nowrap transition ${active ? "bg-white font-semibold text-brand" : "text-white/80 hover:bg-white/10"}`}>
            <span aria-hidden className="w-5 text-center">{it.icon}</span>
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
