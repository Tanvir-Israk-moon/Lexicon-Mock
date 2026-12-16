"use client";
// Renders any question group. Used by the exam screens and by the CMS live preview.
import { Fragment, type ReactNode } from "react";
import { BLANK_RE, LETTERS, blankKey } from "@/lib/questions";
import type { Answers, CompletionGroup, MatchingGroup, McqGroup, McqMultiGroup, QuestionGroup, TfngGroup } from "@/lib/types";

export interface GroupViewProps {
  group: QuestionGroup;
  numbers: Record<string, number[]>;
  range?: [number, number];
  answers: Answers;
  onAnswer: (key: string, value: string | string[]) => void;
  onFocusNumber?: (n: number) => void;
  disabled?: boolean;
}

const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] ?? "" : v ?? "");

export function QuestionGroupView(props: GroupViewProps) {
  const { group, range } = props;
  const heading = range ? (range[0] === range[1] ? `Question ${range[0]}` : `Questions ${range[0]}–${range[1]}`) : "Questions";
  return (
    <section className="exam-surface mb-8 rounded-xl border border-slate-200 bg-white p-5" data-group={group.id}>
      <h3 className="text-base font-bold">{heading}</h3>
      {group.instructions && <p className="exam-muted mt-1 mb-4 text-[0.95em] whitespace-pre-line text-slate-600">{group.instructions}</p>}
      {group.type === "mcq" && <McqView {...props} group={group} />}
      {group.type === "mcq_multi" && <McqMultiView {...props} group={group} />}
      {(group.type === "tfng" || group.type === "ynng") && <TfngView {...props} group={group} />}
      {group.type === "matching" && <MatchingView {...props} group={group} />}
      {group.type === "completion" && <CompletionView {...props} group={group} />}
    </section>
  );
}

function Num({ n }: { n?: number }) {
  return <span className="mr-2 inline-grid h-7 min-w-7 place-items-center rounded-md bg-brand px-1.5 text-xs font-bold text-white">{n}</span>;
}

function McqView({ group, numbers, answers, onAnswer, onFocusNumber, disabled }: GroupViewProps & { group: McqGroup }) {
  return (
    <div className="space-y-5">
      {group.questions.map((q) => {
        const n = numbers[q.id]?.[0];
        return (
          <fieldset key={q.id} id={`q-${n}`} data-qnum={n} tabIndex={-1} className="scroll-mt-24 outline-none">
            <legend className="mb-2 flex items-start font-medium"><Num n={n} />{q.text}</legend>
            <div className="ml-9 space-y-1.5">
              {q.options.map((opt, i) => (
                <label key={i} className="flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-50 has-[:checked]:bg-accent-light">
                  <input type="radio" className="mt-1 accent-[var(--color-accent)]" name={q.id} disabled={disabled} checked={str(answers[q.id]) === LETTERS[i]} onChange={() => onAnswer(q.id, LETTERS[i])} onFocus={() => n && onFocusNumber?.(n)} />
                  <span><b className="mr-1.5">{LETTERS[i]}</b>{opt}</span>
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}

function McqMultiView({ group, numbers, answers, onAnswer, onFocusNumber, disabled }: GroupViewProps & { group: McqMultiGroup }) {
  const nums = numbers[group.id] ?? [];
  const picked = Array.isArray(answers[group.id]) ? (answers[group.id] as string[]) : [];
  const toggle = (k: string) => {
    const next = picked.includes(k) ? picked.filter((p) => p !== k) : [...picked, k].slice(-group.choose);
    onAnswer(group.id, next.sort());
  };
  return (
    <fieldset id={`q-${nums[0]}`} data-qnum={nums[0]} tabIndex={-1} className="scroll-mt-24 outline-none">
      <legend className="mb-2 flex items-start font-medium">
        <span className="mr-2 inline-grid h-7 place-items-center rounded-md bg-brand px-2 text-xs font-bold text-white">{nums.join("–")}</span>
        {group.text}
      </legend>
      <p className="exam-muted mb-2 ml-1 text-xs text-slate-500">Choose {group.choose}. Selected {picked.length} of {group.choose}.</p>
      <div className="space-y-1.5">
        {group.options.map((opt, i) => (
          <label key={i} className="flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-50 has-[:checked]:bg-accent-light">
            <input type="checkbox" className="mt-1 accent-[var(--color-accent)]" disabled={disabled} checked={picked.includes(LETTERS[i])} onChange={() => toggle(LETTERS[i])} onFocus={() => nums[0] && onFocusNumber?.(nums[0])} />
            <span><b className="mr-1.5">{LETTERS[i]}</b>{opt}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function TfngView({ group, numbers, answers, onAnswer, onFocusNumber, disabled }: GroupViewProps & { group: TfngGroup }) {
  const opts = group.type === "tfng" ? ["TRUE", "FALSE", "NOT GIVEN"] : ["YES", "NO", "NOT GIVEN"];
  return (
    <div className="space-y-4">
      {group.questions.map((q) => {
        const n = numbers[q.id]?.[0];
        return (
          <fieldset key={q.id} id={`q-${n}`} data-qnum={n} tabIndex={-1} className="scroll-mt-24 outline-none">
            <legend className="mb-2 flex items-start"><Num n={n} />{q.text}</legend>
            <div className="ml-9 flex flex-wrap gap-2">
              {opts.map((o) => (
                <label key={o} className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-300 px-3 py-1 text-sm hover:bg-slate-50 has-[:checked]:border-accent has-[:checked]:bg-accent-light">
                  <input type="radio" className="accent-[var(--color-accent)]" name={q.id} disabled={disabled} checked={str(answers[q.id]) === o} onChange={() => onAnswer(q.id, o)} onFocus={() => n && onFocusNumber?.(n)} />
                  {o}
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}

function MatchingView({ group, numbers, answers, onAnswer, onFocusNumber, disabled }: GroupViewProps & { group: MatchingGroup }) {
  const used = new Set(group.questions.map((q) => str(answers[q.id])).filter(Boolean));
  const showList = group.options.some((o) => o.text.trim());
  return (
    <div className="space-y-4">
      {group.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={group.image} alt="Map or plan for this task" className="mx-auto max-h-[420px] rounded-lg border border-slate-200" />
      )}
      {showList && (
        <div className="exam-surface rounded-lg border border-slate-200 bg-slate-50 p-4">
          {group.optionsTitle && <p className="mb-2 text-sm font-bold">{group.optionsTitle}</p>}
          <ul className="space-y-1 text-[0.95em]">
            {group.options.map((o) => (
              <li key={o.key} className={!group.allowReuse && used.has(o.key) ? "text-slate-400 line-through" : ""}>
                <b className="mr-2 inline-block min-w-6">{o.key}</b>{o.text}
              </li>
            ))}
          </ul>
        </div>
      )}
      {group.questions.map((q) => {
        const n = numbers[q.id]?.[0];
        return (
          <div key={q.id} className="flex flex-wrap items-center gap-2">
            <Num n={n} />
            <span className="flex-1">{q.text}</span>
            <select
              id={`q-${n}`}
              data-qnum={n}
              aria-label={`Question ${n}`}
              className="input w-auto min-w-24 scroll-mt-24"
              disabled={disabled}
              value={str(answers[q.id])}
              onChange={(e) => onAnswer(q.id, e.target.value)}
              onFocus={() => n && onFocusNumber?.(n)}
            >
              <option value="">–</option>
              {group.options.map((o) => (
                <option key={o.key} value={o.key}>{o.key}</option>
              ))}
            </select>
          </div>
        );
      })}
    </div>
  );
}

function inline(text: string, blank: (id: string) => ReactNode): ReactNode[] {
  const parts = text.split(BLANK_RE);
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <Fragment key={i}>{blank(p)}</Fragment>
    ) : (
      <Fragment key={i}>
        {p.split(/\*\*(.+?)\*\*/g).map((s, j) => (j % 2 ? <strong key={j}>{s}</strong> : s))}
      </Fragment>
    ),
  );
}

function CompletionView({ group, numbers, answers, onAnswer, onFocusNumber, disabled }: GroupViewProps & { group: CompletionGroup }) {
  const blank = (id: string) => {
    const key = blankKey(group.id, id);
    const n = numbers[key]?.[0];
    const common = {
      id: `q-${n}`,
      "data-qnum": n,
      "aria-label": `Question ${n}`,
      disabled,
      onFocus: () => n && onFocusNumber?.(n),
    };
    if (group.wordBank?.length)
      return (
        <select {...common} className="mx-1 my-0.5 inline-block scroll-mt-24 rounded-md border border-slate-400 bg-white px-2 py-0.5 text-[0.95em] font-semibold" value={str(answers[key])} onChange={(e) => onAnswer(key, e.target.value)}>
          <option value="">{n}</option>
          {group.wordBank.map((w) => (
            <option key={w.key} value={w.key}>{w.key}. {w.text}</option>
          ))}
        </select>
      );
    return (
      <input
        {...common}
        type="text"
        autoComplete="off"
        spellCheck={false}
        placeholder={String(n ?? "")}
        className="mx-1 my-0.5 inline-block w-36 scroll-mt-24 rounded-md border border-slate-400 bg-white px-2 py-0.5 text-center text-[0.95em] font-semibold outline-none placeholder:font-bold placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/25"
        value={str(answers[key])}
        onChange={(e) => onAnswer(key, e.target.value)}
      />
    );
  };

  const lines = group.template.split("\n");
  const blocks: ReactNode[] = [];
  let table: string[][] = [];
  const flushTable = (k: number) => {
    if (!table.length) return;
    const [head, ...rows] = table;
    blocks.push(
      <div key={`t${k}`} className="my-3 overflow-x-auto">
        <table className="w-full border-collapse text-[0.95em]">
          <thead>
            <tr>{head.map((c, i) => <th key={i} className="border border-slate-300 bg-slate-100 px-3 py-2 text-left font-semibold exam-surface">{inline(c, blank)}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={ri}>{r.map((c, ci) => <td key={ci} className="border border-slate-300 px-3 py-2">{inline(c, blank)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>,
    );
    table = [];
  };

  if (group.layout === "flowchart") {
    const steps = lines.filter((l) => l.trim());
    blocks.push(
      <div key="flow" className="flex flex-col items-center">
        {steps.map((s, i) => (
          <Fragment key={i}>
            <div className="exam-surface w-full max-w-md rounded-lg border-2 border-slate-300 bg-white px-4 py-2.5 text-center">{inline(s, blank)}</div>
            {i < steps.length - 1 && <div className="text-xl leading-6 text-slate-400">↓</div>}
          </Fragment>
        ))}
      </div>,
    );
  } else {
    lines.forEach((raw, i) => {
      const l = raw.trimEnd();
      if (l.trim().startsWith("|")) {
        table.push(l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
        return;
      }
      flushTable(i);
      if (!l.trim()) blocks.push(<div key={i} className="h-2" />);
      else if (l.startsWith("# ")) blocks.push(<h4 key={i} className="mt-3 mb-1 font-bold">{inline(l.slice(2), blank)}</h4>);
      else if (l.startsWith("- ")) blocks.push(<p key={i} className="ml-4 flex gap-2 leading-9"><span>•</span><span>{inline(l.slice(2), blank)}</span></p>);
      else if (group.layout === "form") {
        const [label, ...rest] = l.split(":");
        blocks.push(
          <p key={i} className="grid grid-cols-[minmax(8rem,14rem)_1fr] gap-2 border-b border-slate-100 leading-9">
            {rest.length ? <><span className="font-medium">{inline(label, blank)}:</span><span>{inline(rest.join(":"), blank)}</span></> : <span className="col-span-2">{inline(l, blank)}</span>}
          </p>,
        );
      } else blocks.push(<p key={i} className={group.layout === "summary" ? "inline leading-9" : "leading-9"}>{inline(l, blank)}{group.layout === "summary" ? " " : null}</p>);
    });
    flushTable(lines.length);
  }

  return (
    <div>
      {group.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={group.image} alt="Diagram for this task" className="mx-auto mb-4 max-h-[380px] rounded-lg border border-slate-200" />
      )}
      {group.wordBank && group.wordBank.length > 0 && (
        <div className="exam-surface mb-4 grid grid-cols-2 gap-x-6 gap-y-1 rounded-lg border border-slate-200 bg-slate-50 p-4 text-[0.95em] sm:grid-cols-3">
          {group.wordBank.map((w) => (
            <span key={w.key}><b className="mr-2">{w.key}</b>{w.text}</span>
          ))}
        </div>
      )}
      <div className={group.layout === "form" || group.layout === "notes" || group.layout === "table" ? "exam-surface rounded-lg border border-slate-200 p-4" : ""}>
        {group.heading && <h4 className="mb-2 text-center font-bold">{group.heading}</h4>}
        {blocks}
      </div>
    </div>
  );
}
