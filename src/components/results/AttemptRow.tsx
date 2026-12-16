import Link from "next/link";
import { BandPill, ModuleBadge, StatusBadge } from "@/components/ui/Badges";
import { formatBand } from "@/lib/questions";
import type { AttemptWithSections } from "@/lib/queries";
import { pendingMarking } from "@/lib/queries";

export function AttemptTable({ attempts, base, showUser = false }: { attempts: AttemptWithSections[]; base: string; showUser?: boolean }) {
  if (attempts.length === 0) return <p className="card p-8 text-center text-sm text-slate-500">No attempts yet.</p>;
  return (
    <div className="card overflow-x-auto">
      <table className="data-table">
        <thead>
          <tr>
            {showUser && <th>Candidate</th>}
            <th>Test</th>
            <th>Modules</th>
            <th>Date</th>
            <th>Status</th>
            <th className="text-center">Overall</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {attempts.map((a) => {
            const pending = pendingMarking(a);
            const inProgress = a.status === "in_progress";
            return (
              <tr key={a.id} className="hover:bg-slate-50/60">
                {showUser && (
                  <td>
                    <p className="font-medium">{a.userName}</p>
                    <p className="text-xs text-slate-500">{a.userEmail}</p>
                  </td>
                )}
                <td>
                  <p className="font-medium text-brand">{a.title}</p>
                  <p className="text-xs text-slate-500 capitalize">{a.mode} test{a.practice && " · practice"}</p>
                </td>
                <td>
                  <div className="flex flex-wrap gap-1">
                    {a.sections.map((s) => (
                      <span key={s.id} className="inline-flex items-center gap-1">
                        <ModuleBadge module={s.module} />
                        <span className="text-xs font-semibold text-slate-600">{s.status === "submitted" ? formatBand(s.band) : "…"}</span>
                      </span>
                    ))}
                  </div>
                </td>
                <td className="text-xs whitespace-nowrap text-slate-500">{a.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td>
                <td>{pending ? <StatusBadge status="pending" /> : <StatusBadge status={a.status} />}{pending && <p className="mt-1 text-[11px] text-amber-700">Writing to be marked</p>}</td>
                <td className="text-center"><div className="inline-block"><BandPill band={a.overallBand} /></div></td>
                <td className="text-right whitespace-nowrap">
                  {inProgress && !showUser ? <Link href={`/exam/${a.id}`} className="btn-accent btn-sm">Continue</Link> : <Link href={`${base}/${a.id}`} className="btn-ghost btn-sm">View</Link>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
