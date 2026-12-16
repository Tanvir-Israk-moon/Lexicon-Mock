import Link from "next/link";
import { notFound } from "next/navigation";
import { getTest, TESTS } from "@/lib/tests";

export function generateStaticParams() {
  return TESTS.map((t) => ({ id: t.id }));
}

const RULES: Record<string, string[]> = {
  listening: [
    "You will hear each recording once only.",
    "Answer the questions while you listen.",
    "Check your spelling: misspelled answers are marked wrong.",
  ],
  reading: [
    "The passage is on the left and the questions are on the right.",
    "The test ends automatically when the timer reaches zero.",
    "For gap-fill questions, use words from the passage.",
  ],
  writing: [
    "Switch between Task 1 and Task 2 with the tabs.",
    "Task 2 is worth twice as much as Task 1.",
    "Your essays are saved so your teacher can review them.",
  ],
  speaking: [
    "Allow microphone access when your browser asks.",
    "Each question has a time limit; recording stops automatically.",
    "You can play back and download your recordings at the end.",
  ],
};

export default async function TestIntro({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const test = getTest(id);
  if (!test) notFound();
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="card p-8">
        <div className="text-xs font-semibold uppercase tracking-wide text-accent">{test.module}</div>
        <h1 className="mt-1 text-2xl font-bold text-brand">{test.title}</h1>
        <p className="mt-2 text-slate-600">{test.description}</p>
        <p className="mt-4 text-sm"><strong>Time allowed:</strong> {test.durationMinutes} minutes</p>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-700">
          {RULES[test.module].map((r) => <li key={r}>{r}</li>)}
        </ul>
        <div className="mt-8 flex gap-3">
          <Link href={`/tests/${test.id}/take`} className="btn-accent">Start test</Link>
          <Link href="/tests" className="btn-ghost">Back</Link>
        </div>
      </div>
    </div>
  );
}
