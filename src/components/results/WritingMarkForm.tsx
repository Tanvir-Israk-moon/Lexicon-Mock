"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveWritingMarks } from "@/lib/actions/admin";
import { formatBand, taskBand, writingBand } from "@/lib/questions";
import type { CriterionScores, WritingFeedback } from "@/lib/types";

const CRITERIA: [keyof CriterionScores, string][] = [
  ["ta", "Task achievement / response"],
  ["cc", "Coherence & cohesion"],
  ["lr", "Lexical resource"],
  ["gra", "Grammatical range & accuracy"],
];
const BANDS = Array.from({ length: 19 }, (_, i) => i * 0.5);

export function WritingMarkForm({ sectionId, tasks, initial }: { sectionId: string; tasks: { id: string; title: string }[]; initial: WritingFeedback | null }) {
  const router = useRouter();
  const [fb, setFb] = useState<WritingFeedback>(
    initial ?? { tasks: Object.fromEntries(tasks.map((t) => [t.id, { ta: NaN, cc: NaN, lr: NaN, gra: NaN, comment: "" }])), overallComment: "" },
  );
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});
  const [saving, setSaving] = useState(false);

  const set = (taskId: string, k: keyof CriterionScores | "comment", v: string) =>
    setFb((f) => ({ ...f, tasks: { ...f.tasks, [taskId]: { ...f.tasks[taskId], [k]: k === "comment" ? v : Number(v) } } }));

  const complete = tasks.every((t) => CRITERIA.every(([k]) => Number.isFinite(fb.tasks[t.id]?.[k])));
  const preview = complete ? writingBand(tasks.map((t) => taskBand(fb.tasks[t.id]))) : null;

  const save = async () => {
    setSaving(true);
    setMsg({});
    const r = await saveWritingMarks(sectionId, fb);
    setSaving(false);
    if (r.ok) {
      setMsg({ ok: `Saved. Writing band ${formatBand(r.band)}.` });
      router.refresh();
    } else setMsg({ error: r.error });
  };

  return (
    <div className="card border-2 border-accent/40 p-6">
      <h3 className="text-lg font-bold text-brand">Mark this writing</h3>
      <p className="mb-4 text-sm text-slate-500">Give each criterion a band. The task band is the average, and Task 2 counts double.</p>
      <div className="space-y-6">
        {tasks.map((t) => (
          <div key={t.id} className="rounded-xl bg-slate-50 p-4">
            <p className="mb-3 font-semibold">{t.title}</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {CRITERIA.map(([k, label]) => (
                <label key={k} className="text-xs">
                  <span className="label text-xs">{label}</span>
                  <select className="input" value={Number.isFinite(fb.tasks[t.id]?.[k]) ? String(fb.tasks[t.id][k]) : ""} onChange={(e) => set(t.id, k, e.target.value)}>
                    <option value="">–</option>
                    {BANDS.map((b) => <option key={b} value={b}>{formatBand(b)}</option>)}
                  </select>
                </label>
              ))}
            </div>
            <label className="mt-3 block text-xs">
              <span className="label text-xs">Feedback for {t.title}</span>
              <textarea className="input min-h-24" value={fb.tasks[t.id]?.comment ?? ""} onChange={(e) => set(t.id, "comment", e.target.value)} />
            </label>
          </div>
        ))}
        <label className="block">
          <span className="label">Overall comment</span>
          <textarea className="input min-h-24" value={fb.overallComment} onChange={(e) => setFb((f) => ({ ...f, overallComment: e.target.value }))} />
        </label>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">Writing band: <b className="text-brand">{preview === null ? "–" : formatBand(preview)}</b></p>
        <div className="flex items-center gap-3">
          {msg.error && <span className="text-sm text-red-600">{msg.error}</span>}
          {msg.ok && <span className="text-sm text-accent-dark">{msg.ok}</span>}
          <button className="btn-accent" onClick={save} disabled={saving || !complete}>{saving ? "Saving…" : "Save marks"}</button>
        </div>
      </div>
    </div>
  );
}
