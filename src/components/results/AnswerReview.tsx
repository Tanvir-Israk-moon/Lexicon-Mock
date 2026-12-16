"use client";
import { useState } from "react";
import type { ReviewRow } from "@/lib/review";

const FILTERS = [
  ["all", "All"],
  ["correct", "Correct"],
  ["wrong", "Incorrect"],
  ["blank", "Unanswered"],
] as const;

export function AnswerReview({ rows, sectionTitles }: { rows: ReviewRow[]; sectionTitles: string[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>("all");
  const count = (f: string) => (f === "all" ? rows.length : rows.filter((r) => (f === "wrong" ? r.status === "wrong" || r.status === "partial" : r.status === f)).length);
  const shown = rows.filter((r) => filter === "all" || (filter === "wrong" ? r.status === "wrong" || r.status === "partial" : r.status === filter));
  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap gap-2 border-b border-slate-100 p-4">
        {FILTERS.map(([f, l]) => (
          <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-3 py-1 text-xs font-semibold ${filter === f ? "bg-brand text-white" : "bg-slate-100 text-slate-600"}`}>
            {l} ({count(f)})
          </button>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th className="w-14">Q</th>
              <th>Question</th>
              <th>Your answer</th>
              <th>Correct answer</th>
              <th className="w-16 text-center">Mark</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r, i) => {
              const header = i === 0 || shown[i - 1].sectionIndex !== r.sectionIndex;
              return [
                header && (
                  <tr key={`h${r.sectionIndex}-${i}`}>
                    <td colSpan={5} className="bg-brand-50 text-xs font-semibold text-brand">{sectionTitles[r.sectionIndex]}</td>
                  </tr>
                ),
                <tr key={r.numbers.join("-")} className={r.status === "correct" ? "" : r.status === "blank" ? "bg-slate-50/60" : "bg-red-50/40"}>
                  <td className="font-bold text-brand">{r.numbers.join("–")}</td>
                  <td>
                    <p className="text-sm">{r.prompt}</p>
                    <p className="text-[11px] text-slate-400">{r.typeLabel}</p>
                  </td>
                  <td className={r.status === "correct" ? "font-medium text-accent-dark" : r.status === "blank" ? "text-slate-400 italic" : "font-medium text-red-600"}>
                    {r.given || "No answer"}
                  </td>
                  <td className="font-medium text-slate-800">{r.correct}</td>
                  <td className="text-center">
                    <span className={`badge ${r.status === "correct" ? "bg-accent-light text-accent-dark" : r.status === "partial" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-600"}`}>
                      {r.status === "correct" ? "✓" : r.status === "partial" ? "½" : "✗"} {r.scored}/{r.marks}
                    </span>
                  </td>
                </tr>,
              ];
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
