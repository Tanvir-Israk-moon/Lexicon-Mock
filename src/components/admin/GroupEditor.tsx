"use client";
import { LETTERS, ROMAN, blankIdsInTemplate, groupTypeLabel } from "@/lib/questions";
import type { CompletionGroup, CompletionLayout, MatchingGroup, McqGroup, McqMultiGroup, Option, QuestionGroup, TfngGroup } from "@/lib/types";
import { uid } from "./presets";
import { MediaField } from "./Uploader";

type Props<G> = { group: G; onChange: (g: G) => void };

export function GroupEditor({ group, range, onChange, onRemove, onMove, onDuplicate }: {
  group: QuestionGroup;
  range?: [number, number];
  onChange: (g: QuestionGroup) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
  onDuplicate: () => void;
}) {
  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2.5">
        <span className="badge bg-brand text-white">{range ? (range[0] === range[1] ? `Q${range[0]}` : `Q${range[0]}–${range[1]}`) : "No questions"}</span>
        <span className="font-semibold text-brand">{groupTypeLabel(group)}</span>
        <div className="ml-auto flex gap-1">
          <button type="button" className="btn-ghost btn-sm" onClick={() => onMove(-1)} aria-label="Move up">↑</button>
          <button type="button" className="btn-ghost btn-sm" onClick={() => onMove(1)} aria-label="Move down">↓</button>
          <button type="button" className="btn-ghost btn-sm" onClick={onDuplicate}>Duplicate</button>
          <button type="button" className="btn-danger btn-sm" onClick={() => confirm("Delete this question group?") && onRemove()}>Delete</button>
        </div>
      </div>
      <div className="space-y-4 p-4">
        <div>
          <label className="label">Instructions shown to candidates</label>
          <textarea className="input" rows={2} value={group.instructions} onChange={(e) => onChange({ ...group, instructions: e.target.value })} />
        </div>
        {group.type === "mcq" && <McqEditor group={group} onChange={onChange} />}
        {group.type === "mcq_multi" && <McqMultiEditor group={group} onChange={onChange} />}
        {(group.type === "tfng" || group.type === "ynng") && <TfngEditor group={group} onChange={onChange} />}
        {group.type === "matching" && <MatchingEditor group={group} onChange={onChange} />}
        {group.type === "completion" && <CompletionEditor group={group} onChange={onChange} />}
      </div>
    </div>
  );
}

const lines = (s: string) => s.split("\n");

function McqEditor({ group, onChange }: Props<McqGroup>) {
  const setQ = (i: number, patch: Partial<McqGroup["questions"][number]>) => onChange({ ...group, questions: group.questions.map((q, j) => (j === i ? { ...q, ...patch } : q)) });
  return (
    <div className="space-y-4">
      {group.questions.map((q, i) => (
        <div key={q.id} className="rounded-lg border border-slate-200 p-3">
          <div className="flex gap-2">
            <input className="input" placeholder="Question text" value={q.text} onChange={(e) => setQ(i, { text: e.target.value })} />
            <button type="button" className="btn-danger btn-sm" onClick={() => onChange({ ...group, questions: group.questions.filter((_, j) => j !== i) })}>✕</button>
          </div>
          <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_140px]">
            <div>
              <label className="label text-xs">Options, one per line (lettered A, B, C… automatically)</label>
              <textarea className="input font-mono text-xs" rows={Math.max(3, q.options.length)} value={q.options.join("\n")} onChange={(e) => setQ(i, { options: lines(e.target.value) })} />
            </div>
            <div>
              <label className="label text-xs">Correct answer</label>
              <select className="input" value={q.answer ?? ""} onChange={(e) => setQ(i, { answer: e.target.value })}>
                <option value="">–</option>
                {q.options.map((_, k) => <option key={k} value={LETTERS[k]}>{LETTERS[k]}</option>)}
              </select>
            </div>
          </div>
        </div>
      ))}
      <button type="button" className="btn-ghost btn-sm" onClick={() => onChange({ ...group, questions: [...group.questions, { id: uid(), text: "", options: ["", "", "", ""], answer: "" }] })}>+ Add question</button>
    </div>
  );
}

function McqMultiEditor({ group, onChange }: Props<McqMultiGroup>) {
  const answers = group.answers ?? [];
  return (
    <div className="space-y-3">
      <div><label className="label">Question</label><input className="input" value={group.text} onChange={(e) => onChange({ ...group, text: e.target.value })} /></div>
      <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
        <div>
          <label className="label">Options, one per line</label>
          <textarea className="input font-mono text-xs" rows={Math.max(5, group.options.length)} value={group.options.join("\n")} onChange={(e) => onChange({ ...group, options: lines(e.target.value) })} />
        </div>
        <div className="space-y-2">
          <label className="label">Number of answers</label>
          <select className="input" value={group.choose} onChange={(e) => onChange({ ...group, choose: Number(e.target.value), answers: answers.slice(0, Number(e.target.value)) })}>
            {[2, 3, 4].map((n) => <option key={n} value={n}>Choose {n}</option>)}
          </select>
          <label className="label">Correct letters</label>
          <div className="flex flex-wrap gap-2">
            {group.options.map((_, k) => (
              <label key={k} className="flex items-center gap-1 text-sm">
                <input type="checkbox" checked={answers.includes(LETTERS[k])} onChange={(e) => onChange({ ...group, answers: (e.target.checked ? [...answers, LETTERS[k]] : answers.filter((a) => a !== LETTERS[k])).sort() })} />
                {LETTERS[k]}
              </label>
            ))}
          </div>
          <p className="text-xs text-slate-500">Worth {group.choose} marks (one per correct letter).</p>
        </div>
      </div>
    </div>
  );
}

function TfngEditor({ group, onChange }: Props<TfngGroup>) {
  const opts = group.type === "tfng" ? ["TRUE", "FALSE", "NOT GIVEN"] : ["YES", "NO", "NOT GIVEN"];
  return (
    <div className="space-y-2">
      {group.questions.map((q, i) => (
        <div key={q.id} className="flex gap-2">
          <input className="input" placeholder="Statement" value={q.text} onChange={(e) => onChange({ ...group, questions: group.questions.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)) })} />
          <select className="input w-40" value={q.answer ?? ""} onChange={(e) => onChange({ ...group, questions: group.questions.map((x, j) => (j === i ? { ...x, answer: e.target.value } : x)) })}>
            <option value="">–</option>
            {opts.map((o) => <option key={o}>{o}</option>)}
          </select>
          <button type="button" className="btn-danger btn-sm" onClick={() => onChange({ ...group, questions: group.questions.filter((_, j) => j !== i) })}>✕</button>
        </div>
      ))}
      <button type="button" className="btn-ghost btn-sm" onClick={() => onChange({ ...group, questions: [...group.questions, { id: uid(), text: "", answer: "" }] })}>+ Add statement</button>
    </div>
  );
}

function OptionList({ options, onChange, keyStyle, textPlaceholder }: { options: Option[]; onChange: (o: Option[]) => void; keyStyle: "letters" | "roman"; textPlaceholder: string }) {
  const nextKey = (i: number) => (keyStyle === "roman" ? ROMAN[i] : LETTERS[i]) ?? String(i + 1);
  return (
    <div className="space-y-1.5">
      {options.map((o, i) => (
        <div key={i} className="flex gap-2">
          <input className="input w-16 text-center font-bold" value={o.key} onChange={(e) => onChange(options.map((x, j) => (j === i ? { ...x, key: e.target.value } : x)))} />
          <input className="input" placeholder={textPlaceholder} value={o.text} onChange={(e) => onChange(options.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
          <button type="button" className="btn-danger btn-sm" onClick={() => onChange(options.filter((_, j) => j !== i))}>✕</button>
        </div>
      ))}
      <div className="flex gap-2">
        <button type="button" className="btn-ghost btn-sm" onClick={() => onChange([...options, { key: nextKey(options.length), text: "" }])}>+ Add option</button>
        <button type="button" className="btn-ghost btn-sm" onClick={() => onChange(options.map((o, i) => ({ ...o, key: nextKey(i) })))}>Re-letter</button>
      </div>
    </div>
  );
}

function MatchingEditor({ group, onChange }: Props<MatchingGroup>) {
  return (
    <div className="space-y-4">
      {group.variant === "map" && <MediaField label="Map / plan image" accept="image/*" value={group.image} onChange={(image) => onChange({ ...group, image })} />}
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <input className="input" value={group.optionsTitle ?? ""} placeholder="Box title, e.g. List of Headings" onChange={(e) => onChange({ ...group, optionsTitle: e.target.value })} />
          </div>
          <OptionList options={group.options} keyStyle={group.variant === "headings" ? "roman" : "letters"} textPlaceholder={group.variant === "map" ? "(optional) description" : "Option text"} onChange={(options) => onChange({ ...group, options })} />
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={group.allowReuse} onChange={(e) => onChange({ ...group, allowReuse: e.target.checked })} />
            Options can be used more than once
          </label>
        </div>
        <div className="space-y-1.5">
          <p className="label">Questions and correct options</p>
          {group.questions.map((q, i) => (
            <div key={q.id} className="flex gap-2">
              <input className="input" placeholder={group.variant === "headings" ? "Paragraph B" : "Question text"} value={q.text} onChange={(e) => onChange({ ...group, questions: group.questions.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)) })} />
              <select className="input w-24" value={q.answer ?? ""} onChange={(e) => onChange({ ...group, questions: group.questions.map((x, j) => (j === i ? { ...x, answer: e.target.value } : x)) })}>
                <option value="">–</option>
                {group.options.map((o) => <option key={o.key} value={o.key}>{o.key}</option>)}
              </select>
              <button type="button" className="btn-danger btn-sm" onClick={() => onChange({ ...group, questions: group.questions.filter((_, j) => j !== i) })}>✕</button>
            </div>
          ))}
          <button type="button" className="btn-ghost btn-sm" onClick={() => onChange({ ...group, questions: [...group.questions, { id: uid(), text: "", answer: "" }] })}>+ Add question</button>
        </div>
      </div>
    </div>
  );
}

const LAYOUTS: [CompletionLayout, string][] = [
  ["sentences", "Sentences (one per line)"],
  ["summary", "Summary (flowing paragraph)"],
  ["notes", "Notes (# headings, - bullets)"],
  ["form", "Form (Label: value)"],
  ["table", "Table (| cell | cell |)"],
  ["flowchart", "Flow-chart (one box per line)"],
  ["diagram", "Diagram labels (with image)"],
  ["short_answer", "Short answers (one question per line)"],
];

function CompletionEditor({ group, onChange }: Props<CompletionGroup>) {
  const ids = blankIdsInTemplate(group.template);
  const setTemplate = (template: string) => {
    const now = blankIdsInTemplate(template);
    const blanks = now.map((id) => group.blanks.find((b) => b.id === id) ?? { id, answers: [""] });
    onChange({ ...group, template, blanks });
  };
  const insertBlank = () => {
    const nums = ids.map(Number).filter((n) => !Number.isNaN(n));
    const next = String((nums.length ? Math.max(...nums) : 0) + 1);
    setTemplate(`${group.template}${group.template.endsWith(" ") || !group.template ? "" : " "}[[${next}]]`);
  };
  const bank = group.wordBank;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label">Layout</label>
          <select className="input" value={group.layout} onChange={(e) => onChange({ ...group, layout: e.target.value as CompletionLayout })}>
            {LAYOUTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div><label className="label">Heading (optional)</label><input className="input" value={group.heading ?? ""} onChange={(e) => onChange({ ...group, heading: e.target.value })} /></div>
      </div>
      {(group.layout === "diagram" || group.image !== undefined) && <MediaField label="Image (diagram, chart or plan)" accept="image/*" value={group.image} onChange={(image) => onChange({ ...group, image })} />}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label className="label mb-0">Text with blanks</label>
          <button type="button" className="btn-ghost btn-sm" onClick={insertBlank}>+ Insert blank</button>
        </div>
        <textarea className="input font-mono text-xs leading-6" rows={Math.max(4, group.template.split("\n").length + 1)} value={group.template} onChange={(e) => setTemplate(e.target.value)} />
        <p className="mt-1 text-xs text-slate-500">Write each blank as <code>[[1]]</code>, <code>[[2]]</code>… Use <code># </code> for headings, <code>- </code> for bullets, <code>| a | b |</code> for table rows (first row is the header) and <code>**bold**</code>.</p>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={!!bank} onChange={(e) => onChange({ ...group, wordBank: e.target.checked ? LETTERS.slice(0, 6).map((k) => ({ key: k, text: "" })) : undefined, blanks: group.blanks.map((b) => ({ ...b, answers: [""] })) })} />
        Candidates choose answers from a word list
      </label>
      {bank && <OptionList options={bank} keyStyle="letters" textPlaceholder="Word or phrase" onChange={(wordBank) => onChange({ ...group, wordBank })} />}
      <div>
        <p className="label">Answers</p>
        {ids.length === 0 && <p className="text-sm text-amber-600">No blanks yet.</p>}
        <div className="space-y-1.5">
          {ids.map((id) => {
            const b = group.blanks.find((x) => x.id === id) ?? { id, answers: [""] };
            const setAns = (answers: string[]) => onChange({ ...group, blanks: ids.map((x) => (x === id ? { id, answers } : group.blanks.find((y) => y.id === x) ?? { id: x, answers: [""] })) });
            return (
              <div key={id} className="flex items-center gap-2">
                <code className="w-14 shrink-0 rounded bg-slate-100 px-2 py-1.5 text-center text-xs font-bold">[[{id}]]</code>
                {bank ? (
                  <select className="input" value={b.answers[0] ?? ""} onChange={(e) => setAns([e.target.value])}>
                    <option value="">–</option>
                    {bank.map((w) => <option key={w.key} value={w.key}>{w.key}. {w.text}</option>)}
                  </select>
                ) : (
                  <input className="input" placeholder="Accepted answers separated by / e.g. lunchtime/lunch time/(the) lunch" value={b.answers.join("/")} onChange={(e) => setAns(e.target.value.split("/"))} />
                )}
              </div>
            );
          })}
        </div>
        {!bank && <p className="mt-1 text-xs text-slate-500">Marking ignores capitals and extra spaces. Words in brackets are optional: “(the) museum” accepts “museum” and “the museum”.</p>}
      </div>
    </div>
  );
}
