import Link from "next/link";
import { BandPill, ModuleBadge } from "@/components/ui/Badges";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { deleteMyAttempt } from "@/lib/actions/attempts";
import type { SectionRow } from "@/lib/db/schema";
import { formatBand, taskBand, wordCount } from "@/lib/questions";
import { buildReview, typeBreakdown } from "@/lib/review";
import { MODULE_INFO, type ListeningContent, type ReadingContent, type WritingContent } from "@/lib/types";
import { AnswerReview } from "./AnswerReview";
import { ResultTabs } from "./ResultTabs";
import { WritingMarkForm } from "./WritingMarkForm";

type Detail = {
  id: string;
  title: string;
  mode: string;
  practice: boolean;
  status: string;
  overallBand: number | null;
  createdAt: Date;
  completedAt: Date | null;
  userName: string;
  userEmail: string;
  sections: SectionRow[];
};

export function ResultView({ attempt, admin = false }: { attempt: Detail; admin?: boolean }) {
  const pending = attempt.sections.some((s) => s.module === "writing" && s.status === "submitted" && s.band === null);
  const multi = attempt.sections.length > 1;

  const tabs = attempt.sections.map((s) => ({
    id: s.module,
    label: MODULE_INFO[s.module].label,
    content: s.status !== "submitted" ? (
      <p className="card p-6 text-sm text-slate-500">This module has not been submitted yet.</p>
    ) : s.module === "writing" ? (
      <WritingResult section={s} attempt={attempt} admin={admin} />
    ) : (
      <ObjectiveResult section={s} />
    ),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href={admin ? "/admin/results" : "/dashboard/results"} className="text-sm text-accent">← All results</Link>
          <h1 className="mt-1 text-2xl font-bold text-brand">{attempt.title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {attempt.userName} · <span className="capitalize">{attempt.mode} test</span>
            {attempt.practice && " · practice mode"} · {attempt.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
          </p>
        </div>
        <form action={deleteMyAttempt}>
          <input type="hidden" name="id" value={attempt.id} />
          <ConfirmButton message="Delete this attempt and its results permanently?">Delete attempt</ConfirmButton>
        </form>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {multi && (
          <div className="card flex items-center gap-4 bg-brand p-5 text-white">
            <span className="font-display grid h-16 w-16 place-items-center rounded-full bg-white text-2xl font-bold text-brand">{formatBand(attempt.overallBand)}</span>
            <div>
              <p className="text-xs tracking-wide text-white/70 uppercase">Overall band</p>
              <p className="text-sm">{attempt.overallBand !== null ? "Indicative, without Speaking" : pending ? "Waiting for Writing marks" : "In progress"}</p>
            </div>
          </div>
        )}
        {attempt.sections.map((s) => (
          <div key={s.id} className="card flex items-center gap-4 p-5">
            <BandPill band={s.band} size="lg" />
            <div>
              <ModuleBadge module={s.module} />
              <p className="mt-1 text-sm text-slate-600">
                {s.status !== "submitted" ? "Not submitted" : s.module === "writing" ? (s.band === null ? "Awaiting teacher marking" : "Marked by Lexicon") : `${s.correct} / ${s.total} correct`}
              </p>
            </div>
          </div>
        ))}
      </div>

      <ResultTabs tabs={tabs} />
    </div>
  );
}

function ObjectiveResult({ section }: { section: SectionRow }) {
  const rows = buildReview(section.module, section.content, section.answers);
  const breakdown = typeBreakdown(rows);
  const sectionTitles =
    section.module === "reading" ? (section.content as ReadingContent).passages.map((p, i) => `Passage ${i + 1}: ${p.title}`) : (section.content as ListeningContent).parts.map((p) => p.title);
  const source: { title: string; body: string; audio?: string }[] =
    section.module === "reading"
      ? (section.content as ReadingContent).passages.map((p) => ({ title: p.title, body: p.paragraphs.map((x) => (x.label ? `${x.label}  ${x.text}` : x.text)).join("\n\n") }))
      : (section.content as ListeningContent).parts.map((p) => ({ title: p.title, body: p.transcript || "No transcript available.", audio: p.audioUrl }));
  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <AnswerReview rows={rows} sectionTitles={sectionTitles} />
        <aside className="card h-fit p-5">
          <h3 className="mb-3 font-semibold text-brand">Score by question type</h3>
          <ul className="space-y-3">
            {breakdown.map((b) => {
              const pct = Math.round((b.scored / b.marks) * 100);
              return (
                <li key={b.type}>
                  <div className="flex justify-between text-xs"><span>{b.type}</span><span className="font-semibold">{b.scored}/{b.marks}</span></div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full ${pct >= 70 ? "bg-accent" : pct >= 40 ? "bg-gold" : "bg-red-400"}`} style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-xs text-slate-500">Weakest types are listed first. Focus your practice there.</p>
        </aside>
      </div>
      <details className="card p-5">
        <summary className="cursor-pointer font-semibold text-brand">{section.module === "reading" ? "Show reading passages" : "Show audio transcripts"}</summary>
        <div className="mt-4 space-y-6">
          {source.map((s, i) => (
            <div key={i}>
              <h4 className="mb-2 font-semibold">{s.title}</h4>
              {s.audio && <audio src={s.audio} controls className="mb-2 w-full" />}
              <p className="text-sm leading-relaxed whitespace-pre-line text-slate-700">{s.body}</p>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}

function WritingResult({ section, attempt, admin }: { section: SectionRow; attempt: Detail; admin: boolean }) {
  const tasks = (section.content as WritingContent).tasks;
  const fb = section.feedback;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">{section.band === null ? "A Lexicon teacher will mark your writing and add feedback here." : `Writing band ${formatBand(section.band)}. Task 2 counts twice as much as Task 1.`}</p>
        <a href={`/print/writing/${attempt.id}`} target="_blank" className="btn-primary btn-sm">🖨 Print writing report</a>
      </div>
      {tasks.map((t) => {
        const text = String(section.answers[t.id] ?? "");
        const c = fb?.tasks[t.id];
        return (
          <div key={t.id} className="card overflow-hidden">
            <div className="border-b border-slate-100 bg-slate-50 px-5 py-3">
              <h3 className="font-semibold text-brand">{t.title}</h3>
            </div>
            <div className="grid gap-6 p-5 lg:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold text-slate-500 uppercase">Question</p>
                <p className="text-sm whitespace-pre-line">{t.prompt}</p>
                {t.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.image} alt="" className="mt-3 max-h-64 rounded border border-slate-200" />
                )}
              </div>
              <div>
                <p className="mb-2 flex justify-between text-xs font-semibold text-slate-500 uppercase">
                  <span>Your answer</span>
                  <span className={wordCount(text) < t.minWords ? "text-amber-600" : "text-accent-dark"}>{wordCount(text)} words</span>
                </p>
                <div className="max-h-96 overflow-y-auto rounded-lg bg-slate-50 p-4 text-sm leading-relaxed whitespace-pre-line">{text || <em className="text-slate-400">No answer written.</em>}</div>
              </div>
            </div>
            {c && (
              <div className="border-t border-slate-100 bg-accent-light/40 p-5">
                <div className="flex flex-wrap gap-3">
                  {(
                    [
                      ["Task achievement", c.ta],
                      ["Coherence & cohesion", c.cc],
                      ["Lexical resource", c.lr],
                      ["Grammar", c.gra],
                    ] as const
                  ).map(([l, v]) => (
                    <span key={l} className="rounded-lg bg-white px-3 py-1.5 text-xs"><span className="text-slate-500">{l}</span> <b className="text-brand">{formatBand(v)}</b></span>
                  ))}
                  <span className="rounded-lg bg-brand px-3 py-1.5 text-xs text-white">Task band <b>{formatBand(taskBand(c))}</b></span>
                </div>
                {c.comment && <p className="mt-3 text-sm whitespace-pre-line">{c.comment}</p>}
              </div>
            )}
          </div>
        );
      })}
      {fb?.overallComment && (
        <div className="card p-5">
          <h3 className="mb-2 font-semibold text-brand">Teacher&apos;s overall comment</h3>
          <p className="text-sm whitespace-pre-line">{fb.overallComment}</p>
        </div>
      )}
      {admin && <WritingMarkForm sectionId={section.id} tasks={tasks.map((t) => ({ id: t.id, title: t.title }))} initial={fb} />}
    </div>
  );
}
