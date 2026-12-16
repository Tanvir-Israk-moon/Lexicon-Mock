import { BRAND } from "@/lib/brand";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="bg-brand-dark text-white/80">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div className="space-y-3">
          <Logo light />
          <p className="text-sm">{BRAND.tagline}</p>
        </div>
        <div className="text-sm">
          <h3 className="mb-3 font-semibold text-white">Contact</h3>
          <ul className="space-y-1.5">
            {BRAND.address && <li>{BRAND.address}</li>}
            {BRAND.phone && <li>{BRAND.phone}</li>}
            {BRAND.email && <li>{BRAND.email}</li>}
            <li>
              <a className="hover:text-white" href={BRAND.website}>{BRAND.websiteLabel}</a>
            </li>
          </ul>
        </div>
        <div className="text-sm">
          <h3 className="mb-3 font-semibold text-white">Note</h3>
          <p>Practice tests written by {BRAND.shortName}. Band scores are estimates and are not official IELTS results.</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">© {new Date().getFullYear()} {BRAND.fullName}</div>
    </footer>
  );
}
