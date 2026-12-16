import { logout } from "@/lib/actions/auth";
import { Logo } from "./Logo";
import { PortalNav } from "./PortalNav";

export function PortalShell({ user, nav, home, area, children }: { user: { name: string; email: string }; nav: { href: string; label: string; icon: string }[]; home: string; area: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[250px_1fr]">
      <aside className="no-print flex flex-col bg-brand text-white md:sticky md:top-0 md:h-screen">
        <div className="flex items-center justify-between px-5 py-5">
          <Logo href={home} light />
        </div>
        <p className="px-5 pb-2 text-[11px] font-semibold tracking-widest text-white/50 uppercase">{area}</p>
        <PortalNav items={nav} />
        <div className="mt-auto border-t border-white/10 p-4">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-xs text-white/60">{user.email}</p>
          <form action={logout} className="mt-3">
            <button className="w-full rounded-lg bg-white/10 px-3 py-2 text-left text-sm hover:bg-white/20">Log out</button>
          </form>
        </div>
      </aside>
      <div className="min-w-0">
        <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">{children}</main>
      </div>
    </div>
  );
}
