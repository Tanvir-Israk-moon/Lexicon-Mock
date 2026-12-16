import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ExamShell } from "@/components/exam/ExamShell";
import { Logo } from "@/components/ui/Logo";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { startSection } from "@/lib/actions/attempts";
import { closeSection } from "@/lib/attempt-core";
import { requireUser } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { buildItems, stripAnswers } from "@/lib/questions";
import { MODULE_INFO, type ListeningContent, type ReadingContent, type WritingContent } from "@/lib/types";

export const dynamic = "force-dynamic";
const GRACE_SECONDS = 30;

const RULES: Record<string, string[]> = {
  listening: [
    "Put on your headphones and check the volume before you start.",
    "In exam mode, each part's audio plays once only. You cannot pause or replay it.",
    "Read the questions for each part before you press play.",
    "Your answers are saved automatically as you type.",
  ],
  reading: [
    "Passages are on the left, questions on the right. Drag the divider to resize.",
    "Select text in a passage to highlight it.",
    "Use the numbers at the bottom to move between questions, and flag any you want to check later.",
    "When the time ends, your answers are submitted automatically.",
  ],
  writing: [
    "Complete both tasks. Spend about 20 minutes on Task 1 and 40 minutes on Task 2.",
    "Task 2 counts for twice as much as Task 1.",
    "The word count is shown below each answer.",
    "Your work is saved automatically. A Lexicon teacher will mark it.",
  ],
};

export default async function ExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const [attempt] = await db.select().from(schema.attempts).where(eq(schema.attempts.id, id));
  if (!attempt || attempt.userId !== user.id) notFound();

  const load = () => db.select().from(schema.attemptSections).where(eq(schema.attemptSections.attemptId, id)).orderBy(asc(schema.attemptSections.position));
  let sections = await load();

  // Close any section whose time ran out while the candidate was away.
  const live = sections.find((s) => s.status === "in_progress");
  if (live && !attempt.practice && live.startedAt) {
    const deadline = live.startedAt.getTime() + (live.durationMinutes * 60 + GRACE_SECONDS) * 1000;
    if (Date.now() > deadline) {
      await closeSection(live, live.answers);
      sections = await load();
    }
  }

  const current = sections.find((s) => s.status !== "submitted");
  if (!current) redirect(`/dashboard/results/${id}`);
  const index = sections.indexOf(current);
  const stepLabel = sections.length > 1 ? `Module ${index + 1} of ${sections.length}` : MODULE_INFO[current.module].label;

  if (current.status === "not_started") {
    const info = MODULE_INFO[current.module];
    const count =
      current.module === "writing"
        ? `${(current.content as WritingContent).tasks.length} tasks`
        : `${buildItems(current.module, current.content).reduce((s, i) => s + i.numbers.length, 0)} questions · ${current.module === "reading" ? (current.content as ReadingContent).passages.length + " passages" : (current.content as ListeningContent).parts.length + " parts"}`;
    return (
      <div className="min-h-screen bg-brand-50">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
            <Logo href="/dashboard" />
            <Link href="/dashboard" className="text-sm text-slate-500 hover:text-brand">Save and exit</Link>
          </div>
        </header>
        <main className="mx-auto max-w-4xl px-4 py-10">
          <ol className="mb-8 flex flex-wrap gap-2">
            {sections.map((s, i) => (
              <li key={s.id} className={`badge px-3 py-1 ${s.status === "submitted" ? "bg-accent text-white" : s.id === current.id ? "bg-brand text-white" : "bg-white text-slate-500"}`}>
                {i + 1}. {MODULE_INFO[s.module].label} {s.status === "submitted" && "✓"}
              </li>
            ))}
          </ol>
          <div className="card overflow-hidden">
            <div className="bg-brand px-8 py-6 text-white">
              <p className="text-sm text-white/70">{attempt.title} · {stepLabel}</p>
              <h1 className="mt-1 text-3xl font-bold">IELTS {info.label}</h1>
              <p className="mt-2 text-white/80">{current.testTitle}</p>
            </div>
            <div className="grid gap-8 p-8 md:grid-cols-[1fr_220px]">
              <div>
                <h2 className="mb-3 font-semibold text-brand">Instructions to candidates</h2>
                <ul className="list-disc space-y-2 pl-5 text-slate-700">
                  {RULES[current.module].map((r) => <li key={r}>{r}</li>)}
                  {attempt.practice && <li><b>Practice mode:</b> the timer does not submit your answers automatically{current.module === "listening" ? ", and you can replay the audio" : ""}.</li>}
                </ul>
              </div>
              <div className="space-y-3 rounded-xl bg-brand-50 p-5 text-sm">
                <p><span className="text-slate-500">Time</span><br /><b className="text-lg text-brand">{current.durationMinutes} minutes</b></p>
                <p><span className="text-slate-500">Content</span><br /><b className="text-brand">{count}</b></p>
                <p><span className="text-slate-500">Candidate</span><br /><b className="text-brand">{user.name}</b></p>
              </div>
            </div>
            <form action={startSection.bind(null, current.id)} className="flex items-center justify-between border-t border-slate-100 px-8 py-5">
              <p className="text-sm text-slate-500">The timer starts when you press Start.</p>
              <SubmitButton className="btn-accent px-8" pendingText="Starting…">Start {info.label}</SubmitButton>
            </form>
          </div>
        </main>
      </div>
    );
  }

  const total = current.durationMinutes * 60;
  const elapsed = current.startedAt ? Math.floor((Date.now() - current.startedAt.getTime()) / 1000) : 0;
  return (
    <ExamShell
      sectionId={current.id}
      module={current.module}
      testTitle={current.testTitle}
      content={stripAnswers(current.module, current.content)}
      initialAnswers={current.answers}
      remainingSeconds={Math.max(0, total - elapsed)}
      totalSeconds={total}
      practice={attempt.practice}
      candidateName={user.name}
      stepLabel={stepLabel}
    />
  );
}
