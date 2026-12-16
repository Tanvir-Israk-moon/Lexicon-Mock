"use client";

import { useEffect, useState } from "react";
import type { WritingTest } from "@/lib/types";
import { wordCount } from "@/lib/scoring";
import TestBar from "./TestBar";
import type { FinishFn } from "./TestRunner";

export default function WritingRunner({ test, onFinish }: { test: WritingTest; onFinish: FinishFn }) {
  const draftKey = `lexicon-mock:draft:${test.id}`;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [tab, setTab] = useState(0);
  const task = test.tasks[tab];

  // Restore an unfinished draft, and keep saving it in case the page is closed.
  useEffect(() => {
    try { setAnswers(JSON.parse(localStorage.getItem(draftKey) ?? "{}")); } catch {}
  }, [draftKey]);
  useEffect(() => { localStorage.setItem(draftKey, JSON.stringify(answers)); }, [answers, draftKey]);

  const finish = () => { localStorage.removeItem(draftKey); onFinish(answers); };
  const words = wordCount(answers[task.id] ?? "");

  return (
    <div className="flex h-[calc(100vh-56px)] flex-col">
      <TestBar title={test.title} seconds={test.durationMinutes * 60} onExpire={finish} onFinish={finish} finishLabel="Submit" />
      <div className="flex gap-2 border-b border-slate-200 bg-white px-4 py-2">
        {test.tasks.map((t, i) => (
          <button key={t.id} onClick={() => setTab(i)} className={i === tab ? "btn-primary" : "btn-ghost"}>
            {t.title} <span className="text-xs opacity-70">({wordCount(answers[t.id] ?? "")} words)</span>
          </button>
        ))}
      </div>
      <div className="grid min-h-0 flex-1 md:grid-cols-2">
        <div className="overflow-y-auto border-r border-slate-200 bg-white p-6 text-[15px] leading-7">
          {task.prompt.map((p, i) => <p key={i} className={i === 0 ? "text-sm italic text-slate-500" : "mt-3"}>{p}</p>)}
          {task.table && (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <caption className="mb-2 text-left font-semibold">{task.table.caption}</caption>
                <thead>
                  <tr>{task.table.headers.map((h) => <th key={h} className="border border-slate-300 bg-slate-100 px-2 py-1 text-left">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {task.table.rows.map((r, i) => (
                    <tr key={i}>{r.map((c, j) => <td key={j} className="border border-slate-300 px-2 py-1">{c}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="flex min-h-0 flex-col p-6">
          <textarea
            value={answers[task.id] ?? ""}
            onChange={(e) => setAnswers((a) => ({ ...a, [task.id]: e.target.value }))}
            placeholder="Write your answer here…"
            spellCheck={false}
            className="min-h-64 flex-1 resize-none rounded-lg border border-slate-300 bg-white p-4 text-[15px] leading-7 focus:border-accent focus:outline-none"
          />
          <div className={`mt-2 text-right text-sm ${words < task.minWords ? "text-amber-700" : "text-accent"}`}>
            {words} words {words < task.minWords && `(at least ${task.minWords} needed)`}
          </div>
        </div>
      </div>
    </div>
  );
}
