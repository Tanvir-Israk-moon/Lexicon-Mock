import { desc } from "drizzle-orm";
import Link from "next/link";
import { ModuleBadge, StatusBadge } from "@/components/ui/Badges";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { PageHeader } from "@/components/ui/PageHeader";
import { deleteMock } from "@/lib/actions/admin";
import { db, schema } from "@/lib/db";
import { MODULES } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mock tests" };

export default async function AdminMocks() {
  const [mocks, tests] = await Promise.all([
    db.select().from(schema.mocks).orderBy(desc(schema.mocks.createdAt)),
    db.select({ id: schema.tests.id, title: schema.tests.title, status: schema.tests.status }).from(schema.tests),
  ]);
  const t = Object.fromEntries(tests.map((x) => [x.id, x]));
  return (
    <div>
      <PageHeader title="Mock tests" subtitle="Combine module tests into full mocks. Students can take a full mock, choose modules, or take one module." actions={<Link href="/admin/mocks/new" className="btn-accent">+ New mock</Link>} />
      <div className="card overflow-x-auto">
        <table className="data-table">
          <thead><tr><th>Title</th><th>Modules</th><th>Status</th><th>Updated</th><th></th></tr></thead>
          <tbody>
            {mocks.map((m) => (
              <tr key={m.id}>
                <td><p className="font-medium text-brand">{m.title}</p><p className="text-xs text-slate-500 capitalize">{m.variant}</p></td>
                <td className="space-y-1">
                  {MODULES.map((mod) => {
                    const id = m[`${mod}TestId` as const];
                    if (!id) return null;
                    return (
                      <p key={mod} className="flex items-center gap-2 text-xs">
                        <ModuleBadge module={mod} />
                        <Link href={`/admin/tests/${id}`} className="hover:underline">{t[id]?.title ?? "Missing test"}</Link>
                        {t[id]?.status === "draft" && <span className="text-amber-600">(draft: students cannot start it)</span>}
                      </p>
                    );
                  })}
                </td>
                <td><StatusBadge status={m.status} /></td>
                <td className="text-xs text-slate-500">{m.updatedAt.toLocaleDateString("en-GB")}</td>
                <td className="text-right whitespace-nowrap">
                  <Link href={`/admin/mocks/${m.id}`} className="btn-ghost btn-sm mr-2">Edit</Link>
                  <form action={deleteMock} className="inline"><input type="hidden" name="id" value={m.id} /><ConfirmButton message={`Delete "${m.title}"? Past results stay.`}>Delete</ConfirmButton></form>
                </td>
              </tr>
            ))}
            {mocks.length === 0 && <tr><td colSpan={5} className="text-center text-slate-500">No mocks yet. Create one, or import the sample from the Overview page.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
