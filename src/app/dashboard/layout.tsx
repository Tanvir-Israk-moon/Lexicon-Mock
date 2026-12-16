import { PortalShell } from "@/components/ui/PortalShell";
import { requireUser } from "@/lib/auth";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "⌂" },
  { href: "/dashboard/mocks", label: "Mock tests", icon: "◎" },
  { href: "/dashboard/practice", label: "Practice by module", icon: "✎" },
  { href: "/dashboard/results", label: "My results", icon: "★" },
  { href: "/dashboard/profile", label: "Profile", icon: "☺" },
];

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const nav = user.role === "admin" ? [...NAV, { href: "/admin", label: "Admin portal", icon: "⚙" }] : NAV;
  return (
    <PortalShell user={user} nav={nav} home="/dashboard" area="Student portal">
      {children}
    </PortalShell>
  );
}
