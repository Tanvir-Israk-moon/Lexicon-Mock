import { PortalShell } from "@/components/ui/PortalShell";
import { requireAdmin } from "@/lib/auth";

const NAV = [
  { href: "/admin", label: "Overview", icon: "⌂" },
  { href: "/admin/tests", label: "Test builder (CMS)", icon: "✎" },
  { href: "/admin/mocks", label: "Mock tests", icon: "◎" },
  { href: "/admin/results", label: "Results & marking", icon: "★" },
  { href: "/admin/students", label: "Students & staff", icon: "☺" },
  { href: "/dashboard", label: "Student view", icon: "↗" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <PortalShell user={user} nav={NAV} home="/admin" area="Admin portal">
      {children}
    </PortalShell>
  );
}
