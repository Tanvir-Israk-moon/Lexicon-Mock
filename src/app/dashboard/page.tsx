import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { AttemptTable } from "@/components/results/AttemptRow";
import { BandPill } from "@/components/ui/Badges";
import { requireUser } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { formatBand } from "@/lib/questions";
import { attemptsWithSections } from "@/lib/queries";
import { MODULES, MODULE_INFO } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function StudentDashboard() {
  const user = await requireUser();
  const attempts = await attemptsWithSections({ userId: user.id });
  const mocks = await db.select().from(schema.mocks).where(eq(schema.mocks.status, "published")).orderBy(desc(schema.mocks.createdAt)).limit(3);
  const completed = attempts.filter((a) => a.status === "completed");
  const inProgress = attempts.filter((a) => a.status === "in_progress");
  const best = Object.fromEntries(
    MODULES.map((m) => [m, Math.max(-1, ...attempts.flatMap((a) => a.sections.filter((s) => s.module === m && s.band !== null).map((s) => s.band!)))]),
  );
  const latestOverall = completed.find((a) => a.overallBand !== null)?.overallBand ?? null;

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-2xl bg-brand p-8 text-white">
        <div className="absolute -top-16 -right-16 h-64 w-64 rounded-full bg-accent/30 blur-3xl" />
        <p className="relative text-sm text-white/70">Welcome back,</p>
        <h1 className="relative text-3xl font-bold">{user.name.split(" ")[0]}</h1>
        <p className="relative mt-2 max-w-xl text-white/80">Choose a full mock, pick the modules you want, or practise one module at a time.</p>
        <div className="relative mt-5 flex flex-wrap gap-3">
          <Link href="/dashboard/mocks" className="btn-gold">Take a mock test</Link>
          <Link href="/dashboard/practice" className="btn border border-white/30 text-white hover:bg-white/10">Practise a module</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="card p-5">
          <p className="text-xs text-slate-500 uppercase">Tests completed</p>
          <p className="font-display mt-1 text-3xl font-bold text-brand">{completed.length}</p>
        </div>
        <div className="card flex items-center justify-between p-5">
          <div>
            <p className="text-xs text-slate-500 uppercase">Latest overall</p>
            <p className="mt-1 text-xs text-slate-400">indicative band</p>
          </div>
          <BandPill band={latestOverall} />
        </div>
        {MODULES.map((m) => (
          <div key={m} className="card p-5">
            <p className="text-xs text-slate-500 uppercase">Best {MODULE_INFO[m].label}</p>
            <p className="font-display mt-1 text-3xl font-bold text-brand">{best[m] >= 0 ? formatBand(best[m]) : "–"}</p>
          </div>
        ))}
      </div>

      {inProgress.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold text-brand">Continue where you left off</h2>
          <AttemptTable attempts={inProgress} base="/dashboard/results" />
        </section>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-brand">Latest mock tests</h2>
          <Link href="/dashboard/mocks" className="text-sm font-semibold text-accent">See all</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {mocks.length === 0 && <p className="card p-6 text-sm text-slate-500 md:col-span-3">No mock tests have been published yet.</p>}
          {mocks.map((m) => (
            <Link key={m.id} href="/dashboard/mocks" className="card block p-5 transition hover:-translate-y-0.5 hover:shadow-md">
              <p className="text-xs font-semibold text-accent uppercase">{m.variant}</p>
              <h3 className="mt-1 font-semibold text-brand">{m.title}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-slate-500">{m.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-brand">Recent results</h2>
          <Link href="/dashboard/results" className="text-sm font-semibold text-accent">All results</Link>
        </div>
        <AttemptTable attempts={completed.slice(0, 5)} base="/dashboard/results" />
      </section>
    </div>
  );
}
