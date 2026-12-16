import { asc, eq } from "drizzle-orm";
import { ModuleBadge } from "@/components/ui/Badges";
import { PageHeader } from "@/components/ui/PageHeader";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { startAttempt } from "@/lib/actions/attempts";
import { db, schema } from "@/lib/db";
import { MODULES, MODULE_INFO } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Practice by module" };

export default async function PracticePage() {
  const tests = await db.select().from(schema.tests).where(eq(schema.tests.status, "published")).orderBy(asc(schema.tests.title));
  return (
    <div>
      <PageHeader title="Practice by module" subtitle="Single-module tests. Results appear as soon as you submit (Writing is marked by a teacher)." />
      <div className="space-y-10">
        {MODULES.map((m) => {
          const list = tests.filter((t) => t.module === m);
          return (
            <section key={m} id={m}>
              <h2 className="mb-1 text-lg font-bold text-brand">{MODULE_INFO[m].label}</h2>
              <p className="mb-4 text-sm text-slate-500">{MODULE_INFO[m].blurb}</p>
              {list.length === 0 && <p className="text-sm text-slate-400">No {m} tests yet.</p>}
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {list.map((t) => (
                  <div key={t.id} className="card flex flex-col p-5">
                    <div className="flex items-center gap-2"><ModuleBadge module={t.module} /><span className="text-xs text-slate-500 capitalize">{t.variant} · {t.durationMinutes} min</span></div>
                    <h3 className="mt-2 font-semibold text-brand">{t.title}</h3>
                    <p className="mt-1 mb-4 line-clamp-2 text-sm text-slate-500">{t.description}</p>
                    <form action={startAttempt} className="mt-auto flex items-center justify-between gap-2">
                      <input type="hidden" name="testId" value={t.id} />
                      <label className="flex items-center gap-1.5 text-xs text-slate-500"><input type="checkbox" name="practice" className="accent-[var(--color-accent)]" /> Practice mode</label>
                      <SubmitButton className="btn-accent btn-sm" pendingText="Preparing…">Start</SubmitButton>
                    </form>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
