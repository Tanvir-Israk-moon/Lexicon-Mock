import { count, eq, gte } from "drizzle-orm";
import Link from "next/link";
import { AttemptTable } from "@/components/results/AttemptRow";
import { PageHeader } from "@/components/ui/PageHeader";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { importSamples } from "@/lib/actions/admin";
import { db, schema } from "@/lib/db";
import { attemptsWithSections, pendingMarking } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const weekAgo = new Date(Date.now() - 7 * 86400000);
  const [[students], [testsCount], [published], [mocksCount], [week]] = await Promise.all([
    db.select({ n: count() }).from(schema.users).where(eq(schema.users.role, "student")),
    db.select({ n: count() }).from(schema.tests),
    db.select({ n: count() }).from(schema.tests).where(eq(schema.tests.status, "published")),
    db.select({ n: count() }).from(schema.mocks),
    db.select({ n: count() }).from(schema.attempts).where(gte(schema.attempts.createdAt, weekAgo)),
  ]);
  const recent = await attemptsWithSections({ limit: 100 });
  const pending = recent.filter(pendingMarking);

  const stats = [
    ["Students", students.n, "/admin/students"],
    ["Module tests", `${published.n} / ${testsCount.n}`, "/admin/tests"],
    ["Mock tests", mocksCount.n, "/admin/mocks"],
    ["Attempts (7 days)", week.n, "/admin/results"],
    ["Writing to mark", pending.length, "/admin/results?filter=pending"],
  ] as const;

  return (
    <div className="space-y-8">
      <PageHeader title="Admin overview" subtitle="Manage tests, students and marking." actions={<Link href="/admin/tests/new" className="btn-accent">+ New test</Link>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map(([label, value, href]) => (
          <Link key={label} href={href} className="card p-5 transition hover:shadow-md">
            <p className="text-xs text-slate-500 uppercase">{label}</p>
            <p className="font-display mt-1 text-3xl font-bold text-brand">{value}</p>
          </Link>
        ))}
      </div>

      {testsCount.n === 0 && (
        <div className="card flex flex-wrap items-center justify-between gap-4 border-2 border-dashed border-accent/50 p-6">
          <div>
            <h2 className="font-semibold text-brand">Start with the sample mock</h2>
            <p className="text-sm text-slate-500">Adds a full original Academic mock (Listening, Reading, Writing) that uses every question type. You can edit or delete it later.</p>
          </div>
          <form action={importSamples}><SubmitButton className="btn-accent" pendingText="Importing…">Import sample mock</SubmitButton></form>
        </div>
      )}

      <section>
        <h2 className="mb-3 text-lg font-bold text-brand">Writing waiting for marks</h2>
        <AttemptTable attempts={pending.slice(0, 10)} base="/admin/results" showUser />
      </section>
      <section>
        <h2 className="mb-3 text-lg font-bold text-brand">Latest attempts</h2>
        <AttemptTable attempts={recent.slice(0, 10)} base="/admin/results" showUser />
      </section>
    </div>
  );
}
