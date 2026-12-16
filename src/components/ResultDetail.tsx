"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Attempt, ListeningTest, ReadingTest, Test, WritingTest } from "@/lib/types";
import { getAttempt } from "@/lib/storage";
import { getTest } from "@/lib/tests";
import { allQuestions, correctAnswerText, isCorrect, wordCount } from "@/lib/scoring";

export default function ResultDetail({ id }: { id: string }) {
  const [attempt, setAttempt] = useState<Attempt | null | undefined>(undefined);
  useEffect(() => setAttempt(getAttempt(id) ?? null), [id]);

  if (attempt === undefined) return null;
  const test = attempt && getTest(attempt.testId);
  if (!attempt || !test) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p>This result isn&apos;t saved in this browser.</p>
        <Link href="/results" className="btn-ghost mt-4">All results</Link>
      </div>
    );
  }

  const minutes = Math.max(1, Math.round((+new Date(attempt.finishedAt) - +new Date(attempt.startedAt)) / 60000));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link href="/results" className="text-sm text-slate-500 hover:underline">← All results</Link>
      <div className="card mt-3 flex flex-wrap items-center justify-between gap-6 p-6">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-accent">{test.module}</div>
          <h1 className="text-2xl font-bold text-brand">{test.title}</h1>
          <p className="text-sm text-slate-500">Finished {new Date(attempt.finishedAt).toLocaleString()} · {minutes} min</p>
        </div>
        {attempt.score && (
          <div className="text-center">
            <div className="text-5xl font-bold text-accent">{attempt.score.band}</div>
            <div className="text-sm text-slate-600">Estimated band · {attempt.score.correct}/{attempt.score.total} correct</div>
          </div>
        )}
      </div>
      {attempt.score && attempt.score.total < 40 && (
        <p className="mt-3 text-xs text-slate-500">
          This test has {attempt.score.total} questions, so the band is scaled to a 40-question paper and is a rough estimate.
        </p>
      )}
      <div className="mt-8"><Review test={test} attempt={attempt} /></div>
      <div className="mt-8 flex gap-3">
        <Link href={`/tests/${test.id}/take`} className="btn-primary">Try again</Link>
        <Link href="/tests" className="btn-ghost">More tests</Link>
      </div>
    </div>
  );
}

function Review({ test, attempt }: { test: Test; attempt: Attempt }) {
  if (test.module === "reading" || test.module === "listening") return <AnswerReview test={test} attempt={attempt} />;
  if (test.module === "writing") return <WritingReview test={test} attempt={attempt} />;
  return (
    <div className="card p-6 text-sm">
      <h2 className="font-semibold">Speaking</h2>
      <ul className="mt-3 space-y-1">
        {Object.entries(attempt.answers).map(([k, v]) => <li key={k}><span className="font-mono text-slate-500">{k}</span> — {v}</li>)}
      </ul>
      <p className="mt-3 text-slate-500">Send your downloaded recordings to your teacher for a band score.</p>
    </div>
  );
}

function AnswerReview({ test, attempt }: { test: ReadingTest | ListeningTest; attempt: Attempt }) {
  return (
    <div className="space-y-6">
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr><th className="px-4 py-2">#</th><th className="px-4 py-2">Question</th><th className="px-4 py-2">Your answer</th><th className="px-4 py-2">Correct answer</th></tr>
          </thead>
          <tbody>
            {allQuestions(test).map((q, i) => {
              const given = attempt.answers[q.id];
              const ok = isCorrect(q, given);
              return (
                <tr key={q.id} className="border-t border-slate-100 align-top">
                  <td className="px-4 py-2 font-semibold">{i + 1}</td>
                  <td className="px-4 py-2 text-slate-700">{q.prompt}</td>
                  <td className={`px-4 py-2 font-medium ${ok ? "text-accent" : "text-red-600"}`}>{ok ? "✓ " : "✗ "}{given?.trim() || "—"}</td>
                  <td className="px-4 py-2">{correctAnswerText(q)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {test.module === "listening" && test.sections.map((s, i) => (
        <details key={i} className="card p-4">
          <summary className="cursor-pointer font-semibold">Transcript: {s.title}</summary>
          <div className="mt-3 space-y-2 text-sm leading-6">{s.transcript.map((l, j) => <p key={j}>{l}</p>)}</div>
        </details>
      ))}
    </div>
  );
}

function WritingReview({ test, attempt }: { test: WritingTest; attempt: Attempt }) {
  const download = () => {
    const text = test.tasks.map((t) => `${t.title} (${wordCount(attempt.answers[t.id] ?? "")} words)\n\n${attempt.answers[t.id] ?? ""}`).join("\n\n----------\n\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${test.id}-${attempt.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="space-y-6">
      {test.tasks.map((t) => {
        const text = attempt.answers[t.id] ?? "";
        const words = wordCount(text);
        return (
          <div key={t.id} className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{t.title}</h2>
              <span className={`text-sm ${words < t.minWords ? "text-amber-700" : "text-accent"}`}>{words} words (minimum {t.minWords})</span>
            </div>
            <p className="mt-4 whitespace-pre-wrap text-[15px] leading-7">{text || <em className="text-slate-400">No answer</em>}</p>
          </div>
        );
      })}
      <div className="flex items-center gap-3">
        <button className="btn-ghost" onClick={download}>Download essays</button>
        <span className="text-xs text-slate-500">Writing is marked by your teacher.</span>
      </div>
    </div>
  );
}
