import { desc } from "drizzle-orm";
import Link from "next/link";
import { ModuleBadge, StatusBadge } from "@/components/ui/Badges";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { PageHeader } from "@/components/ui/PageHeader";
import { deleteTest, duplicateTest, setTestStatus } from "@/lib/actions/admin";
import { db, schema } from "@/lib/db";
import { buildItems } from "@/lib/questions";
import { MODULES, type WritingContent } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Test builder" };

export default async function AdminTests({ searchParams }: { searchParams: Promise<{ module?: string; error?: string }> }) {
  const { module = "all", error } = await searchParams;
  const all = await db.select().from(schema.tests).orderBy(desc(schema.tests.updatedAt));
  const tests = module === "all" ? all : all.filter((t) => t.module === module);
  return (
    <div>
      <PageHeader
        title="Test builder (CMS)"
        subtitle="Create and edit Listening, Reading and Writing tests. Published tests appear in the practice library and can be used in mocks."
        actions={
          <>
            {MODULES.map((m) => <Link key={m} href={`/admin/tests/new?module=${m}`} className="btn-ghost btn-sm capitalize">+ {m}</Link>)}
          </>
        }
      />
      {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div className="mb-4 flex gap-2">
        {["all", ...MODULES].map((m) => (
          <Link key={m} href={`/admin/tests?module=${m}`} className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${module === m ? "bg-brand text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>
            {m} ({m === "all" ? all.length : all.filter((t) => t.module === m).length})
          </Link>
        ))}
      </div>
      <div className="card overflow-x-auto">
        <table className="data-table">
          <thead><tr><th>Title</th><th>Module</th><th>Content</th><th>Status</th><th>Updated</th><th className="text-right">Actions</th></tr></thead>
          <tbody>
            {tests.map((t) => {
              const size = t.module === "writing" ? `${(t.content as WritingContent).tasks.length} tasks` : `${buildItems(t.module, t.content).reduce((s, i) => s + i.marks, 0)} questions`;
              return (
                <tr key={t.id}>
                  <td><Link href={`/admin/tests/${t.id}`} className="font-medium text-brand hover:underline">{t.title}</Link><p className="text-xs text-slate-500 capitalize">{t.variant} · {t.durationMinutes} min</p></td>
                  <td><ModuleBadge module={t.module} /></td>
                  <td className="text-sm">{size}</td>
                  <td><StatusBadge status={t.status} /></td>
                  <td className="text-xs text-slate-500">{t.updatedAt.toLocaleDateString("en-GB")}</td>
                  <td className="text-right whitespace-nowrap">
                    <div className="inline-flex gap-1">
                      <Link href={`/admin/tests/${t.id}`} className="btn-ghost btn-sm">Edit</Link>
                      <form action={setTestStatus}><input type="hidden" name="id" value={t.id} /><input type="hidden" name="status" value={t.status === "published" ? "draft" : "published"} /><button className="btn-ghost btn-sm">{t.status === "published" ? "Unpublish" : "Publish"}</button></form>
                      <form action={duplicateTest}><input type="hidden" name="id" value={t.id} /><button className="btn-ghost btn-sm">Duplicate</button></form>
                      <form action={deleteTest}><input type="hidden" name="id" value={t.id} /><ConfirmButton message={`Delete "${t.title}"? Past results keep their own copy.`}>Delete</ConfirmButton></form>
                    </div>
                  </td>
                </tr>
              );
            })}
            {tests.length === 0 && <tr><td colSpan={6} className="text-center text-slate-500">No tests yet. Create one with the buttons above.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
