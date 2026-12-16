import Link from "next/link";
import { AttemptTable } from "@/components/results/AttemptRow";
import { PageHeader } from "@/components/ui/PageHeader";
import { attemptsWithSections, pendingMarking } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "Results" };

const FILTERS = [
  ["all", "All"],
  ["pending", "Writing to mark"],
  ["completed", "Completed"],
  ["in_progress", "In progress"],
] as const;

export default async function AdminResults({ searchParams }: { searchParams: Promise<{ filter?: string; q?: string }> }) {
  const { filter = "all", q = "" } = await searchParams;
  let list = await attemptsWithSections({ limit: 1000 });
  if (filter === "pending") list = list.filter(pendingMarking);
  if (filter === "completed" || filter === "in_progress") list = list.filter((a) => a.status === filter);
  const term = q.trim().toLowerCase();
  if (term) list = list.filter((a) => [a.userName, a.userEmail, a.title].some((s) => s?.toLowerCase().includes(term)));
  return (
    <div>
      <PageHeader title="Results & marking" subtitle="Every attempt by every student. Open one to see answers or mark Writing." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {FILTERS.map(([f, l]) => (
          <Link key={f} href={`/admin/results?filter=${f}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${filter === f ? "bg-brand text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>{l}</Link>
        ))}
        <form className="ml-auto">
          <input type="hidden" name="filter" value={filter} />
          <input name="q" defaultValue={q} placeholder="Search student or test…" className="input w-64" />
        </form>
      </div>
      <AttemptTable attempts={list} base="/admin/results" showUser />
    </div>
  );
}
