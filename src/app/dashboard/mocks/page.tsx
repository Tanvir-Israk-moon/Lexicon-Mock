import { desc, eq } from "drizzle-orm";
import { StartMock } from "@/components/results/StartMock";
import { PageHeader } from "@/components/ui/PageHeader";
import { db, schema } from "@/lib/db";
import { MODULES, type ModuleName } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mock tests" };

export default async function MocksPage() {
  const mocks = await db.select().from(schema.mocks).where(eq(schema.mocks.status, "published")).orderBy(desc(schema.mocks.createdAt));
  return (
    <div>
      <PageHeader title="Mock tests" subtitle="Take a full test, or choose the modules you want to do today." />
      {mocks.length === 0 && <p className="card p-8 text-center text-sm text-slate-500">No mock tests are available yet. Please check back soon.</p>}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {mocks.map((m) => {
          const modules = MODULES.filter((mod) => m[`${mod}TestId` as const]) as ModuleName[];
          return (
            <div key={m.id} className="card flex flex-col p-6">
              <span className="badge self-start bg-brand-50 text-brand capitalize">{m.variant}</span>
              <h2 className="mt-3 text-lg font-bold text-brand">{m.title}</h2>
              <p className="mt-1 mb-5 text-sm text-slate-500">{m.description}</p>
              <div className="mt-auto"><StartMock mockId={m.id} modules={modules} /></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
