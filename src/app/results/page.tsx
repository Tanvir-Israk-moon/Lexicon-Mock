"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Attempt } from "@/lib/types";
import { deleteAttempt, loadAttempts } from "@/lib/storage";
import { getTest } from "@/lib/tests";

export default function ResultsPage() {
  const [attempts, setAttempts] = useState<Attempt[] | null>(null);
  useEffect(() => setAttempts(loadAttempts()), []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold text-brand">My results</h1>
      <p className="mt-1 text-sm text-slate-500">Results are saved in this browser.</p>
      {attempts && attempts.length === 0 && (
        <div className="card mt-6 p-8 text-center">
          <p className="text-slate-600">You haven&apos;t finished a test yet.</p>
          <Link href="/tests" className="btn-accent mt-4">Choose a test</Link>
        </div>
      )}
      <div className="mt-6 space-y-3">
        {attempts?.map((a) => (
          <div key={a.id} className="card flex items-center justify-between gap-4 p-4">
            <div>
              <div className="font-semibold">{getTest(a.testId)?.title ?? a.testId}</div>
              <div className="text-xs text-slate-500">{new Date(a.finishedAt).toLocaleString()}</div>
            </div>
            <div className="flex items-center gap-3">
              {a.score ? (
                <span className="rounded-md bg-accent-light px-3 py-1 text-sm font-semibold text-accent">
                  Band {a.score.band} · {a.score.correct}/{a.score.total}
                </span>
              ) : (
                <span className="rounded-md bg-slate-100 px-3 py-1 text-xs text-slate-600">Teacher review</span>
              )}
              <Link href={`/results/${a.id}`} className="btn-ghost">View</Link>
              <button className="text-xs text-slate-400 hover:text-red-600"
                onClick={() => { if (confirm("Delete this result?")) { deleteAttempt(a.id); setAttempts(loadAttempts()); } }}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
