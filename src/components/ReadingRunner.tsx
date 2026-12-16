"use client";

import { useState } from "react";
import type { ReadingTest } from "@/lib/types";
import TestBar from "./TestBar";
import QuestionGroups from "./QuestionGroups";
import type { FinishFn } from "./TestRunner";

export default function ReadingRunner({ test, onFinish }: { test: ReadingTest; onFinish: FinishFn }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [section, setSection] = useState(0);
  const s = test.sections[section];
  const startAt = 1 + test.sections.slice(0, section).reduce((n, x) => n + x.groups.reduce((m, g) => m + g.questions.length, 0), 0);
  const total = test.sections.reduce((n, x) => n + x.groups.reduce((m, g) => m + g.questions.length, 0), 0);
  const answered = Object.values(answers).filter((v) => v.trim()).length;

  return (
    <div className="flex h-[calc(100vh-56px)] flex-col">
      <TestBar
        title={test.title}
        seconds={test.durationMinutes * 60}
        onExpire={() => onFinish(answers)}
        onFinish={() => onFinish(answers)}
        extra={<span className="hidden text-xs text-slate-500 sm:inline">{answered}/{total} answered</span>}
      />
      {test.sections.length > 1 && (
        <div className="flex gap-2 border-b border-slate-200 bg-white px-4 py-2">
          {test.sections.map((x, i) => (
            <button key={i} onClick={() => setSection(i)} className={i === section ? "btn-primary" : "btn-ghost"}>Passage {i + 1}</button>
          ))}
        </div>
      )}
      <div className="grid min-h-0 flex-1 md:grid-cols-2">
        <article className="overflow-y-auto border-r border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold text-brand">{s.title}</h2>
          <div className="mt-4 space-y-4 text-[15px] leading-7">
            {s.passage.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </article>
        <div className="overflow-y-auto p-6">
          <QuestionGroups groups={s.groups} answers={answers} startAt={startAt}
            onChange={(id, v) => setAnswers((a) => ({ ...a, [id]: v }))} />
        </div>
      </div>
    </div>
  );
}
