"use client";

import type { Question, QuestionGroup } from "@/lib/types";

type Props = {
  groups: QuestionGroup[];
  answers: Record<string, string>;
  onChange: (id: string, value: string) => void;
  /** Number shown for the first question. */
  startAt?: number;
};

function Choices({ q, options, value, onChange }: { q: Question; options: { value: string; label: string }[]; value?: string; onChange: (v: string) => void }) {
  return (
    <div className="mt-2 space-y-1">
      {options.map((o) => (
        <label key={o.value} className={`flex cursor-pointer items-start gap-2 rounded-md px-2 py-1 text-sm hover:bg-slate-50 ${value === o.value ? "bg-accent-light" : ""}`}>
          <input type="radio" name={q.id} className="mt-1 accent-[#0f9d8a]" checked={value === o.value} onChange={() => onChange(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}

export default function QuestionGroups({ groups, answers, onChange, startAt = 1 }: Props) {
  let n = startAt - 1;
  return (
    <div className="space-y-8">
      {groups.map((g, gi) => (
        <div key={gi}>
          <p className="rounded-md bg-slate-100 p-3 text-sm text-slate-700">{g.instructions}</p>
          <ol className="mt-4 space-y-5">
            {g.questions.map((q) => {
              n += 1;
              const value = answers[q.id];
              const set = (v: string) => onChange(q.id, v);
              return (
                <li key={q.id} id={`q-${q.id}`} className="flex gap-3">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand text-xs font-bold text-white">{n}</span>
                  <div className="flex-1">
                    {q.type === "gap" ? (
                      <GapPrompt prompt={q.prompt} value={value ?? ""} onChange={set} />
                    ) : (
                      <p className="text-sm font-medium">{q.prompt}</p>
                    )}
                    {q.type === "mcq" && (
                      <Choices q={q} value={value} onChange={set}
                        options={q.options.map((o) => ({ value: o.trim().charAt(0), label: o }))} />
                    )}
                    {q.type === "tfng" && (
                      <Choices q={q} value={value} onChange={set}
                        options={["TRUE", "FALSE", "NOT GIVEN"].map((v) => ({ value: v, label: v }))} />
                    )}
                    {q.type === "ynng" && (
                      <Choices q={q} value={value} onChange={set}
                        options={["YES", "NO", "NOT GIVEN"].map((v) => ({ value: v, label: v }))} />
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </div>
  );
}

function GapPrompt({ prompt, value, onChange }: { prompt: string; value: string; onChange: (v: string) => void }) {
  const [before, after] = prompt.split("___");
  return (
    <p className="text-sm font-medium leading-8">
      {before}
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mx-1 w-40 rounded border border-slate-300 px-2 py-0.5 text-sm focus:border-accent focus:outline-none"
        autoComplete="off"
        spellCheck={false}
      />
      {after}
    </p>
  );
}
