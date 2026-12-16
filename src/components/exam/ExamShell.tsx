"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { finishSection, saveAnswers } from "@/lib/actions/attempts";
import { buildItems, isAnswered, numbering, wordCount } from "@/lib/questions";
import type { Answers, ListeningContent, ModuleName, ReadingContent, TestContent, WritingContent } from "@/lib/types";
import { ListeningPlayer } from "./ListeningPlayer";
import { Passage } from "./Passage";
import { QuestionGroupView } from "./QuestionGroupView";

export interface ExamShellProps {
  sectionId: string;
  module: ModuleName;
  testTitle: string;
  content: TestContent;
  initialAnswers: Answers;
  remainingSeconds: number;
  totalSeconds: number;
  practice: boolean;
  candidateName: string;
  stepLabel: string;
}

type SaveState = "idle" | "saving" | "saved" | "offline";

export function ExamShell(props: ExamShellProps) {
  const { sectionId, module, content, practice } = props;
  const router = useRouter();
  const localKey = `lexicon:answers:${sectionId}`;

  const [answers, setAnswers] = useState<Answers>(props.initialAnswers);
  const [flags, setFlags] = useState<number[]>([]);
  const [part, setPart] = useState(0);
  const [current, setCurrent] = useState(1);
  const [fontSize, setFontSize] = useState(16);
  const [contrast, setContrast] = useState(false);
  const [hideTimer, setHideTimer] = useState(false);
  const [volume, setVolume] = useState(1);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [toast, setToast] = useState<string | null>(null);
  const [split, setSplit] = useState(50);
  const pendingFocus = useRef<number | null>(null);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  const items = useMemo(() => buildItems(module, content), [module, content]);
  const { byKey, groupRange } = useMemo(() => numbering(items), [items]);
  const tasks = module === "writing" ? (content as WritingContent).tasks : [];
  const sections = module === "reading" ? (content as ReadingContent).passages : module === "listening" ? (content as ListeningContent).parts : [];

  // Restore local backup (newer than the server copy if the connection dropped) and preferences.
  useEffect(() => {
    try {
      const local = JSON.parse(localStorage.getItem(localKey) ?? "null");
      if (local?.answers) setAnswers((a) => ({ ...a, ...local.answers }));
      if (local?.flags) setFlags(local.flags);
      const prefs = JSON.parse(localStorage.getItem("lexicon:exam-prefs") ?? "{}");
      if (prefs.fontSize) setFontSize(prefs.fontSize);
      if (prefs.contrast) setContrast(true);
    } catch {}
  }, [localKey]);

  useEffect(() => {
    localStorage.setItem("lexicon:exam-prefs", JSON.stringify({ fontSize, contrast }));
  }, [fontSize, contrast]);

  // Autosave: local copy immediately, server copy after a short pause.
  const firstRender = useRef(true);
  useEffect(() => {
    localStorage.setItem(localKey, JSON.stringify({ answers, flags, at: Date.now() }));
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setSaveState("saving");
    const t = setTimeout(async () => {
      try {
        const r = await saveAnswers(sectionId, answers);
        setSaveState(r.ok ? "saved" : "offline");
      } catch {
        setSaveState("offline");
      }
    }, 1200);
    return () => clearTimeout(t);
  }, [answers, flags, localKey, sectionId]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (!submitting) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [submitting]);

  const submit = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const { next } = await finishSection(sectionId, answersRef.current);
      localStorage.removeItem(localKey);
      router.replace(next);
      router.refresh();
    } catch {
      setSubmitting(false);
      setToast("Could not submit. Check your connection and try again. Your answers are saved on this device.");
    }
  }, [submitting, sectionId, localKey, router]);

  const onAnswer = useCallback((key: string, value: string | string[]) => setAnswers((a) => ({ ...a, [key]: value })), []);

  const goTo = (n: number) => {
    const it = items.find((i) => i.numbers.includes(n));
    if (!it) return;
    setCurrent(n);
    pendingFocus.current = n;
    setPart(it.sectionIndex);
  };

  useEffect(() => {
    const n = pendingFocus.current;
    if (n == null) return;
    pendingFocus.current = null;
    requestAnimationFrame(() => {
      const el = document.getElementById(`q-${n}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      (el as HTMLElement | null)?.focus({ preventScroll: true });
    });
  });

  const answeredNums = useMemo(() => {
    const s = new Set<number>();
    for (const it of items) {
      const v = answers[it.key];
      if (it.kind === "multi") {
        const count = Array.isArray(v) ? v.length : 0;
        it.numbers.slice(0, count).forEach((n) => s.add(n));
      } else if (isAnswered(v)) it.numbers.forEach((n) => s.add(n));
    }
    return s;
  }, [items, answers]);

  const totalQ = items.reduce((s, i) => s + i.numbers.length, 0);
  const toggleFlag = () => setFlags((f) => (f.includes(current) ? f.filter((x) => x !== current) : [...f, current]));

  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };

  return (
    <div className={`exam-root flex h-screen flex-col bg-slate-100 ${contrast ? "contrast" : ""}`} style={{ ["--exam-font" as string]: `${fontSize}px` }}>
      {/* Top bar */}
      <header className="exam-surface flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.svg" alt="Lexicon" className="h-8 w-8" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{props.testTitle}</p>
          <p className="exam-muted truncate text-xs text-slate-500">
            {props.candidateName} · {props.stepLabel} {practice && "· Practice mode"}
          </p>
        </div>
        <Timer remaining={props.remainingSeconds} total={props.totalSeconds} hidden={hideTimer} practice={practice} onWarn={setToast} onExpire={submit} />
        <div className="flex items-center gap-1 text-xs" role="toolbar" aria-label="Display settings">
          <button className="btn-ghost btn-sm" onClick={() => setHideTimer((h) => !h)} title="Show or hide the timer">{hideTimer ? "Show timer" : "Hide timer"}</button>
          <button className="btn-ghost btn-sm" onClick={() => setFontSize((f) => Math.max(13, f - 1))} aria-label="Smaller text">A−</button>
          <button className="btn-ghost btn-sm" onClick={() => setFontSize((f) => Math.min(24, f + 1))} aria-label="Larger text">A+</button>
          <button className="btn-ghost btn-sm" onClick={() => setContrast((c) => !c)} aria-pressed={contrast}>Contrast</button>
          {module === "listening" && (
            <label className="ml-1 flex items-center gap-1" title="Volume">
              <span aria-hidden>🔊</span>
              <input type="range" min={0} max={1} step={0.1} value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="w-20" aria-label="Volume" />
            </label>
          )}
          <button className="btn-ghost btn-sm" onClick={fullscreen}>Full screen</button>
        </div>
        <SaveIndicator state={saveState} />
      </header>

      {toast && (
        <div role="alert" className="flex items-center justify-between bg-gold px-4 py-2 text-sm font-medium text-brand-dark">
          {toast}
          <button onClick={() => setToast(null)} className="font-bold" aria-label="Dismiss">×</button>
        </div>
      )}

      {/* Body */}
      <main className="min-h-0 flex-1">
        {module === "reading" && (
          <SplitPane split={split} onSplit={setSplit}
            left={(content as ReadingContent).passages.map((p, i) => (
              <div key={p.id} hidden={i !== part}><Passage passage={p} /></div>
            ))}
            right={sections[part]?.groups.map((g) => (
              <QuestionGroupView key={g.id} group={g} numbers={byKey} range={groupRange[g.id]} answers={answers} onAnswer={onAnswer} onFocusNumber={setCurrent} />
            ))}
          />
        )}
        {module === "listening" && (
          <div className="h-full overflow-y-auto">
            <div className="mx-auto max-w-4xl space-y-6 p-6">
              {(content as ListeningContent).parts.map((p, i) => (
                <div key={p.id} hidden={i !== part}>
                  <ListeningPlayer part={p} storageKey={`lexicon:played:${sectionId}:${p.id}`} practice={practice} volume={volume} />
                </div>
              ))}
              <div>
                {sections[part]?.groups.map((g) => (
                  <QuestionGroupView key={g.id} group={g} numbers={byKey} range={groupRange[g.id]} answers={answers} onAnswer={onAnswer} onFocusNumber={setCurrent} />
                ))}
              </div>
            </div>
          </div>
        )}
        {module === "writing" && tasks[part] && (
          <SplitPane split={split} onSplit={setSplit}
            left={
              <div>
                <h2 className="text-[1.25em] font-bold">{tasks[part].title}</h2>
                <p className="exam-muted mt-1 text-[0.85em] text-slate-500">
                  You should spend about {tasks[part].suggestedMinutes} minutes on this task. Write at least {tasks[part].minWords} words.
                </p>
                <div className="mt-4 whitespace-pre-line">{tasks[part].prompt}</div>
                {tasks[part].image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={tasks[part].image} alt="Task visual" className="mt-4 max-w-full rounded-lg border border-slate-200 bg-white" />
                )}
                {tasks[part].table && <TaskTable table={tasks[part].table!} />}
              </div>
            }
            right={
              <WritingBox key={tasks[part].id} value={String(answers[tasks[part].id] ?? "")} minWords={tasks[part].minWords} onChange={(v) => onAnswer(tasks[part].id, v)} />
            }
          />
        )}
      </main>

      {/* Bottom navigation */}
      <footer className="exam-surface border-t border-slate-200 bg-white px-3 py-2">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-1 flex-wrap items-center gap-x-5 gap-y-2 overflow-x-auto">
            {module === "writing"
              ? tasks.map((t, i) => {
                  const words = wordCount(String(answers[t.id] ?? ""));
                  return (
                    <button key={t.id} onClick={() => setPart(i)} className={`rounded-lg border px-3 py-1.5 text-sm ${i === part ? "border-brand bg-brand text-white" : "border-slate-300"}`}>
                      {t.title.replace("Writing ", "")} <span className="ml-1 text-xs opacity-75">({words} words)</span>
                    </button>
                  );
                })
              : sections.map((s, si) => {
                  const nums = items.filter((i) => i.sectionIndex === si).flatMap((i) => i.numbers);
                  const done = nums.filter((n) => answeredNums.has(n)).length;
                  return (
                    <div key={si} className="flex items-center gap-1.5">
                      <button onClick={() => setPart(si)} className={`mr-1 text-sm font-semibold whitespace-nowrap ${si === part ? "text-brand underline underline-offset-4" : "exam-muted text-slate-500"}`}>
                        {module === "reading" ? `Passage ${si + 1}` : s.title}
                        <span className="ml-1 text-xs font-normal">({done}/{nums.length})</span>
                      </button>
                      {si === part &&
                        nums.map((n) => (
                          <button
                            key={n}
                            onClick={() => goTo(n)}
                            aria-label={`Question ${n}${answeredNums.has(n) ? ", answered" : ""}${flags.includes(n) ? ", flagged" : ""}`}
                            className={`relative grid h-7 w-7 place-items-center rounded text-xs font-semibold ${answeredNums.has(n) ? "bg-brand text-white" : "bg-slate-100 text-slate-700"} ${current === n ? "ring-2 ring-accent ring-offset-1" : ""}`}
                          >
                            {n}
                            {flags.includes(n) && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-gold ring-1 ring-white" />}
                          </button>
                        ))}
                    </div>
                  );
                })}
          </div>
          <div className="flex items-center gap-2">
            {module !== "writing" && (
              <>
                <button className={`btn-sm btn ${flags.includes(current) ? "bg-gold text-brand-dark" : "btn-ghost"}`} onClick={toggleFlag} title="Mark this question to come back to">
                  ⚑ {flags.includes(current) ? "Flagged" : "Flag"} Q{current}
                </button>
                <button className="btn-ghost btn-sm" onClick={() => goTo(Math.max(1, current - 1))} aria-label="Previous question">◀</button>
                <button className="btn-ghost btn-sm" onClick={() => goTo(Math.min(totalQ, current + 1))} aria-label="Next question">▶</button>
              </>
            )}
            <button className="btn-accent btn-sm" onClick={() => setReviewOpen(true)}>Review & submit</button>
          </div>
        </div>
      </footer>

      {reviewOpen && (
        <ReviewModal
          module={module}
          totalQ={totalQ}
          answered={answeredNums}
          flags={flags}
          tasks={tasks.map((t) => ({ title: t.title, words: wordCount(String(answers[t.id] ?? "")), min: t.minWords }))}
          submitting={submitting}
          onGo={(n) => { setReviewOpen(false); goTo(n); }}
          onClose={() => setReviewOpen(false)}
          onSubmit={submit}
        />
      )}
    </div>
  );
}

function Timer({ remaining, total, hidden, practice, onWarn, onExpire }: { remaining: number; total: number; hidden: boolean; practice: boolean; onWarn: (m: string) => void; onExpire: () => void }) {
  const deadline = useRef(Date.now() + remaining * 1000);
  const [left, setLeft] = useState(remaining);
  const warned = useRef<Set<number>>(new Set());
  const expired = useRef(false);
  useEffect(() => {
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((deadline.current - Date.now()) / 1000));
      setLeft(s);
      for (const m of [10, 5, 1]) {
        if (s <= m * 60 && s > 0 && !warned.current.has(m) && total > m * 60) {
          warned.current.add(m);
          onWarn(`${m} minute${m > 1 ? "s" : ""} remaining.`);
        }
      }
      if (s === 0 && !expired.current) {
        expired.current = true;
        if (practice) onWarn("Time is up. In practice mode you can keep going, then submit when ready.");
        else {
          onWarn("Time is up. Your answers are being submitted.");
          onExpire();
        }
      }
    }, 500);
    return () => clearInterval(t);
  }, [onExpire, onWarn, practice, total]);
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const danger = left <= 300;
  if (hidden) return <span className="exam-muted text-xs text-slate-400">Timer hidden</span>;
  return (
    <div className={`rounded-lg px-3 py-1 font-mono text-lg font-bold tabular-nums ${danger ? "animate-pulse bg-red-50 text-red-600" : "bg-brand-50 text-brand"}`} role="timer" aria-live="off">
      {mm}:{ss}
      <span className="ml-1 font-sans text-[10px] font-normal">left</span>
    </div>
  );
}

function SaveIndicator({ state }: { state: SaveState }) {
  const text = { idle: "", saving: "Saving…", saved: "All answers saved", offline: "Saved on this device" }[state];
  if (!text) return null;
  return <span className={`text-xs ${state === "offline" ? "text-amber-600" : "exam-muted text-slate-500"}`}>{text}</span>;
}

function SplitPane({ left, right, split, onSplit }: { left: React.ReactNode; right: React.ReactNode; split: number; onSplit: (n: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const drag = (e: React.PointerEvent) => {
    const el = box.current;
    if (!el) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect();
      onSplit(Math.min(75, Math.max(25, ((ev.clientX - r.left) / r.width) * 100)));
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  return (
    <div ref={box} className="flex h-full flex-col md:flex-row">
      <div className="exam-surface overflow-y-auto bg-white p-6 md:h-full" style={{ flexBasis: `${split}%` }}>{left}</div>
      <div onPointerDown={drag} className="hidden w-2 cursor-col-resize bg-slate-200 hover:bg-accent md:block" role="separator" aria-orientation="vertical" aria-label="Resize panes" />
      <div className="flex-1 overflow-y-auto p-6 md:h-full">{right}</div>
    </div>
  );
}

function WritingBox({ value, minWords, onChange }: { value: string; minWords: number; onChange: (v: string) => void }) {
  const words = wordCount(value);
  return (
    <div className="flex h-full min-h-[60vh] flex-col">
      <textarea
        className="exam-surface w-full flex-1 resize-none rounded-xl border border-slate-300 bg-white p-4 leading-relaxed outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="off"
        placeholder="Type your answer here…"
        aria-label="Your answer"
      />
      <p className={`mt-2 text-right text-sm ${words < minWords ? "text-amber-600" : "text-accent-dark"}`}>
        Word count: <b>{words}</b> {words < minWords && `(at least ${minWords} needed)`}
      </p>
    </div>
  );
}

function TaskTable({ table }: { table: NonNullable<WritingContent["tasks"][number]["table"]> }) {
  return (
    <table className="mt-4 w-full border-collapse text-[0.9em]">
      {table.caption && <caption className="mb-2 font-semibold">{table.caption}</caption>}
      <thead>
        <tr>{table.headers.map((h, i) => <th key={i} className="border border-slate-300 bg-slate-100 px-2 py-1.5 text-left">{h}</th>)}</tr>
      </thead>
      <tbody>
        {table.rows.map((r, i) => (
          <tr key={i}>{r.map((c, j) => <td key={j} className="border border-slate-300 px-2 py-1.5">{c}</td>)}</tr>
        ))}
      </tbody>
    </table>
  );
}

function ReviewModal(p: {
  module: ModuleName;
  totalQ: number;
  answered: Set<number>;
  flags: number[];
  tasks: { title: string; words: number; min: number }[];
  submitting: boolean;
  onGo: (n: number) => void;
  onClose: () => void;
  onSubmit: () => void;
}) {
  const unanswered = Array.from({ length: p.totalQ }, (_, i) => i + 1).filter((n) => !p.answered.has(n));
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4" role="dialog" aria-modal="true" aria-labelledby="review-title">
      <div className="exam-surface max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="review-title" className="text-xl font-bold">Review your answers</h2>
        {p.module === "writing" ? (
          <ul className="mt-4 space-y-2">
            {p.tasks.map((t) => (
              <li key={t.title} className="flex justify-between rounded-lg bg-slate-50 px-4 py-2 exam-surface">
                <span>{t.title}</span>
                <span className={t.words < t.min ? "text-amber-600" : "text-accent-dark"}>{t.words} words {t.words < t.min && `(minimum ${t.min})`}</span>
              </li>
            ))}
          </ul>
        ) : (
          <>
            <p className="exam-muted mt-1 text-sm text-slate-500">
              {p.answered.size} of {p.totalQ} answered · {unanswered.length} unanswered · {p.flags.length} flagged. Click a number to go to it.
            </p>
            <div className="mt-4 grid grid-cols-8 gap-1.5 sm:grid-cols-10">
              {Array.from({ length: p.totalQ }, (_, i) => i + 1).map((n) => (
                <button key={n} onClick={() => p.onGo(n)} className={`relative h-9 rounded text-sm font-semibold ${p.answered.has(n) ? "bg-brand text-white" : "border border-dashed border-slate-400 text-slate-600"}`}>
                  {n}
                  {p.flags.includes(n) && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-gold" />}
                </button>
              ))}
            </div>
          </>
        )}
        <p className="mt-5 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">Once you submit this module you cannot change your answers.</p>
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn-ghost" onClick={p.onClose}>Back to test</button>
          <button className="btn-accent" onClick={p.onSubmit} disabled={p.submitting}>{p.submitting ? "Submitting…" : "Submit module"}</button>
        </div>
      </div>
    </div>
  );
}
