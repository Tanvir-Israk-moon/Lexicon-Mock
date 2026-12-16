"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { QuestionGroupView } from "@/components/exam/QuestionGroupView";
import { saveTest } from "@/lib/actions/admin";
import { buildItems, numbering } from "@/lib/questions";
import type { Answers, ListeningContent, ListeningPart, ModuleName, QuestionGroup, ReadingContent, ReadingPassage, TestDoc, WritingContent, WritingTask } from "@/lib/types";
import { MODULE_INFO } from "@/lib/types";
import { validateTest } from "@/lib/validate";
import { GroupEditor } from "./GroupEditor";
import { PRESETS, newPart, newPassage, uid } from "./presets";
import { MediaField } from "./Uploader";

/** Trims answers and removes empty values before saving. */
function clean(doc: TestDoc): TestDoc {
  const d = structuredClone(doc);
  const fix = (g: QuestionGroup) => {
    if (g.type === "completion") g.blanks = g.blanks.map((b) => ({ ...b, answers: b.answers.map((a) => a.trim()).filter(Boolean) }));
    if (g.type === "mcq") g.questions.forEach((q) => (q.options = q.options.filter((o, i, arr) => o.trim() || i < arr.length - 1).map((o) => o.trim())));
    if (g.type === "mcq_multi") g.options = g.options.map((o) => o.trim()).filter(Boolean);
  };
  if (d.module === "reading") (d.content as ReadingContent).passages.forEach((p) => p.groups.forEach(fix));
  if (d.module === "listening") (d.content as ListeningContent).parts.forEach((p) => p.groups.forEach(fix));
  return d;
}

export function TestEditor({ initial, notice }: { initial: TestDoc; notice?: string }) {
  const router = useRouter();
  const [doc, setDoc] = useState<TestDoc>(initial);
  const [active, setActive] = useState(0);
  const [view, setView] = useState<"edit" | "preview" | "json">("edit");
  const [json, setJson] = useState("");
  const [msg, setMsg] = useState<{ type: "ok" | "error"; text: string; list?: string[] } | null>(
    notice === "published" ? { type: "ok", text: "Published. Students can now take this test." } : notice === "draft" ? { type: "ok", text: "Draft saved." } : null,
  );
  const [saving, setSaving] = useState(false);
  const [previewAnswers, setPreviewAnswers] = useState<Answers>({});
  const [dirty, setDirty] = useState(false);

  const update = (patch: Partial<TestDoc>) => {
    setDoc((d) => ({ ...d, ...patch }));
    setDirty(true);
  };
  const setContent = (content: TestDoc["content"]) => update({ content });

  const items = useMemo(() => buildItems(doc.module, doc.content), [doc]);
  const { byKey, groupRange } = useMemo(() => numbering(items), [items]);
  const check = useMemo(() => validateTest(doc), [doc]);
  const totalQ = items.reduce((s, i) => s + i.marks, 0);

  const sections: (ReadingPassage | ListeningPart | WritingTask)[] =
    doc.module === "reading" ? (doc.content as ReadingContent).passages : doc.module === "listening" ? (doc.content as ListeningContent).parts : (doc.content as WritingContent).tasks;
  const sectionWord = doc.module === "reading" ? "Passage" : doc.module === "listening" ? "Part" : "Task";

  const setSections = (list: typeof sections) => {
    if (doc.module === "reading") setContent({ passages: list as ReadingPassage[] });
    else if (doc.module === "listening") setContent({ parts: list as ListeningPart[] });
    else setContent({ tasks: list as WritingTask[] });
  };
  const setSection = (i: number, patch: object) => setSections(sections.map((s, j) => (j === i ? { ...s, ...patch } : s)) as typeof sections);
  const addSection = () => {
    const n = sections.length + 1;
    const s = doc.module === "reading" ? newPassage(n) : doc.module === "listening" ? newPart(n) : { id: uid(), title: `Writing Task ${n}`, prompt: "", minWords: 250, suggestedMinutes: 20 };
    setSections([...sections, s] as typeof sections);
    setActive(sections.length);
  };
  const moveSection = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= sections.length) return;
    const list = [...sections];
    [list[i], list[j]] = [list[j], list[i]];
    setSections(list as typeof sections);
    setActive(j);
  };

  const save = async (status: "draft" | "published") => {
    setSaving(true);
    setMsg(null);
    const res = await saveTest(clean({ ...doc, status }));
    setSaving(false);
    if (!res.ok) return setMsg({ type: "error", text: "Fix these problems before publishing:", list: res.errors });
    setDirty(false);
    setDoc((d) => ({ ...d, status, id: res.id! }));
    setMsg({ type: "ok", text: status === "published" ? "Published. Students can now take this test." : "Draft saved.", list: res.warnings });
    if (!initial.id && res.id) router.replace(`/admin/tests/${res.id}?saved=${status}`);
    router.refresh();
  };

  const importJson = () => {
    try {
      const parsed = JSON.parse(json);
      const content = parsed.content ?? parsed;
      if (doc.module === "reading" && !content.passages) throw new Error("Reading JSON needs a passages array.");
      if (doc.module === "listening" && !content.parts) throw new Error("Listening JSON needs a parts array.");
      if (doc.module === "writing" && !content.tasks) throw new Error("Writing JSON needs a tasks array.");
      update({
        content,
        ...(parsed.title ? { title: parsed.title } : {}),
        ...(parsed.description ? { description: parsed.description } : {}),
        ...(parsed.durationMinutes ? { durationMinutes: parsed.durationMinutes } : {}),
      });
      setActive(0);
      setView("edit");
      setMsg({ type: "ok", text: "JSON imported. Review it, then save." });
    } catch (e) {
      setMsg({ type: "error", text: `Could not import: ${(e as Error).message}` });
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ title: doc.title, module: doc.module, variant: doc.variant, description: doc.description, durationMinutes: doc.durationMinutes, content: doc.content }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${doc.title.replace(/[^\w]+/g, "-").toLowerCase() || "test"}.json`;
    a.click();
  };

  const current = sections[active];

  return (
    <div className="space-y-5">
      {/* Sticky toolbar */}
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center gap-2 border-b border-slate-200 bg-[#f5f7fb]/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <div className="mr-auto">
          <p className="text-xs text-slate-500">{MODULE_INFO[doc.module].label} test · {totalQ ? `${totalQ} questions · ` : ""}{doc.status}{dirty && " · unsaved changes"}</p>
          <h1 className="text-lg font-bold text-brand">{doc.title || "Untitled test"}</h1>
        </div>
        <div className="flex rounded-full bg-white p-1 text-sm ring-1 ring-slate-200">
          {(["edit", "preview", "json"] as const).map((v) => (
            <button key={v} type="button" onClick={() => { setView(v); if (v === "json") setJson(JSON.stringify(doc.content, null, 2)); }} className={`rounded-full px-3 py-1 font-semibold capitalize ${view === v ? "bg-brand text-white" : "text-slate-600"}`}>
              {v === "json" ? "JSON" : v}
            </button>
          ))}
        </div>
        <button type="button" className="btn-ghost btn-sm" onClick={exportJson}>Export</button>
        <button type="button" className="btn-ghost btn-sm" disabled={saving} onClick={() => save("draft")}>{doc.status === "published" ? "Unpublish & save" : "Save draft"}</button>
        <button type="button" className="btn-accent btn-sm" disabled={saving} onClick={() => save("published")}>{saving ? "Saving…" : doc.status === "published" ? "Save & keep published" : "Publish"}</button>
      </div>

      {msg && (
        <div className={`rounded-xl px-4 py-3 text-sm ${msg.type === "ok" ? "bg-accent-light text-accent-dark" : "bg-red-50 text-red-700"}`}>
          <p className="font-semibold">{msg.text}</p>
          {msg.list && msg.list.length > 0 && <ul className="mt-1 list-disc pl-5">{msg.list.map((l) => <li key={l}>{l}</li>)}</ul>}
        </div>
      )}

      {/* Details */}
      <div className="card grid gap-4 p-5 md:grid-cols-4">
        <div className="md:col-span-2"><label className="label">Title</label><input className="input" value={doc.title} onChange={(e) => update({ title: e.target.value })} placeholder="e.g. Academic Reading Test 4" /></div>
        <div>
          <label className="label">Variant</label>
          <select className="input" value={doc.variant} onChange={(e) => update({ variant: e.target.value as TestDoc["variant"] })}>
            <option value="academic">Academic</option>
            <option value="general">General Training</option>
          </select>
        </div>
        <div><label className="label">Time (minutes)</label><input className="input" type="number" min={1} value={doc.durationMinutes} onChange={(e) => update({ durationMinutes: Number(e.target.value) })} /></div>
        <div className="md:col-span-4"><label className="label">Description (shown to students)</label><input className="input" value={doc.description} onChange={(e) => update({ description: e.target.value })} /></div>
      </div>

      {/* Checks */}
      {(check.errors.length > 0 || check.warnings.length > 0) && (
        <details className="card p-4 text-sm">
          <summary className="cursor-pointer font-semibold">
            <span className={check.errors.length ? "text-red-600" : "text-amber-600"}>{check.errors.length} problem{check.errors.length !== 1 && "s"}, {check.warnings.length} warning{check.warnings.length !== 1 && "s"}</span>
            <span className="font-normal text-slate-500"> (problems must be fixed before publishing)</span>
          </summary>
          <ul className="mt-2 list-disc space-y-0.5 pl-5">
            {check.errors.map((e) => <li key={e} className="text-red-600">{e}</li>)}
            {check.warnings.map((w) => <li key={w} className="text-amber-700">{w}</li>)}
          </ul>
        </details>
      )}

      {view === "json" ? (
        <div className="card space-y-3 p-5">
          <p className="text-sm text-slate-500">Edit or paste the test content as JSON (for example from a file exported from another test), then press Apply.</p>
          <textarea className="input h-[60vh] font-mono text-xs" value={json} onChange={(e) => setJson(e.target.value)} spellCheck={false} />
          <button type="button" className="btn-primary" onClick={importJson}>Apply JSON</button>
        </div>
      ) : (
        <>
          {/* Section tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {sections.map((s, i) => (
              <button key={s.id} type="button" onClick={() => setActive(i)} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${i === active ? "bg-brand text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>
                {sectionWord} {i + 1}
                {"groups" in s && <span className="ml-1 text-xs opacity-70">({items.filter((it) => it.sectionIndex === i).reduce((n, it) => n + it.marks, 0)} Q)</span>}
              </button>
            ))}
            <button type="button" className="btn-ghost btn-sm" onClick={addSection}>+ Add {sectionWord.toLowerCase()}</button>
          </div>

          {current && view === "edit" && (
            <div className="space-y-5">
              <div className="card space-y-4 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-semibold text-brand">{sectionWord} {active + 1}</h2>
                  <div className="flex gap-1">
                    <button type="button" className="btn-ghost btn-sm" onClick={() => moveSection(active, -1)}>← Move</button>
                    <button type="button" className="btn-ghost btn-sm" onClick={() => moveSection(active, 1)}>Move →</button>
                    <button type="button" className="btn-danger btn-sm" disabled={sections.length === 1} onClick={() => { if (confirm(`Delete ${sectionWord} ${active + 1}?`)) { setSections(sections.filter((_, j) => j !== active) as typeof sections); setActive(Math.max(0, active - 1)); } }}>Delete</button>
                  </div>
                </div>
                {doc.module === "reading" && <PassageFields p={current as ReadingPassage} onChange={(patch) => setSection(active, patch)} />}
                {doc.module === "listening" && <PartFields p={current as ListeningPart} onChange={(patch) => setSection(active, patch)} />}
                {doc.module === "writing" && <TaskFields t={current as WritingTask} onChange={(patch) => setSection(active, patch)} />}
              </div>

              {"groups" in current && (
                <>
                  {current.groups.map((g, gi) => (
                    <GroupEditor
                      key={g.id}
                      group={g}
                      range={groupRange[g.id]}
                      onChange={(ng) => setSection(active, { groups: current.groups.map((x, j) => (j === gi ? ng : x)) })}
                      onRemove={() => setSection(active, { groups: current.groups.filter((_, j) => j !== gi) })}
                      onDuplicate={() => {
                        const copy = reId(structuredClone(g));
                        setSection(active, { groups: [...current.groups.slice(0, gi + 1), copy, ...current.groups.slice(gi + 1)] });
                      }}
                      onMove={(dir) => {
                        const j = gi + dir;
                        if (j < 0 || j >= current.groups.length) return;
                        const list = [...current.groups];
                        [list[gi], list[j]] = [list[j], list[gi]];
                        setSection(active, { groups: list });
                      }}
                    />
                  ))}
                  <AddGroup module={doc.module} onAdd={(g) => setSection(active, { groups: [...current.groups, g] })} />
                </>
              )}
            </div>
          )}

          {current && view === "preview" && (
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between bg-brand px-4 py-2 text-sm text-white">
                <span>Student preview · {sectionWord} {active + 1}</span>
                <button type="button" className="text-xs underline" onClick={() => setPreviewAnswers({})}>Clear answers</button>
              </div>
              <div className="grid md:grid-cols-2">
                <div className="max-h-[75vh] overflow-y-auto border-r border-slate-200 p-6">
                  {doc.module === "reading" && (
                    <>
                      <h2 className="text-xl font-bold">{(current as ReadingPassage).title}</h2>
                      <p className="mb-3 text-sm text-slate-500 italic">{(current as ReadingPassage).subtitle}</p>
                      {(current as ReadingPassage).paragraphs.map((p, i) => <p key={i} className="mb-3 flex gap-3">{p.label && <b>{p.label}</b>}<span className="whitespace-pre-line">{p.text}</span></p>)}
                    </>
                  )}
                  {doc.module === "listening" && (
                    <>
                      <h2 className="text-xl font-bold">{(current as ListeningPart).title}</h2>
                      <p className="mb-3 text-sm text-slate-500">{(current as ListeningPart).context}</p>
                      {(current as ListeningPart).audioUrl && <audio controls src={(current as ListeningPart).audioUrl} className="mb-3 w-full" />}
                      <p className="text-sm whitespace-pre-line text-slate-600">{(current as ListeningPart).transcript}</p>
                    </>
                  )}
                  {doc.module === "writing" && (
                    <>
                      <h2 className="text-xl font-bold">{(current as WritingTask).title}</h2>
                      <p className="mt-3 whitespace-pre-line">{(current as WritingTask).prompt}</p>
                      {(current as WritingTask).image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={(current as WritingTask).image} alt="" className="mt-3 max-w-full" />
                      )}
                    </>
                  )}
                </div>
                <div className="max-h-[75vh] overflow-y-auto bg-slate-100 p-6">
                  {"groups" in current ? (
                    current.groups.map((g) => <QuestionGroupView key={g.id} group={g} numbers={byKey} range={groupRange[g.id]} answers={previewAnswers} onAnswer={(k, v) => setPreviewAnswers((a) => ({ ...a, [k]: v }))} />)
                  ) : (
                    <textarea className="input h-80" placeholder="Candidates type their answer here." />
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function reId(g: QuestionGroup): QuestionGroup {
  g.id = uid();
  if ("questions" in g) g.questions = g.questions.map((q) => ({ ...q, id: uid() })) as typeof g.questions;
  return g;
}

function AddGroup({ module, onAdd }: { module: ModuleName; onAdd: (g: QuestionGroup) => void }) {
  const presets = PRESETS.filter((p) => p.modules.includes(module));
  return (
    <div className="card border-2 border-dashed border-slate-300 p-5">
      <p className="mb-3 font-semibold text-brand">Add a question group</p>
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button key={p.id} type="button" className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand hover:text-white" onClick={() => onAdd(p.make())}>
            + {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function PassageFields({ p, onChange }: { p: ReadingPassage; onChange: (patch: Partial<ReadingPassage>) => void }) {
  const labelled = p.paragraphs.some((x) => x.label);
  const text = p.paragraphs.map((x) => x.text).join("\n\n");
  const setText = (t: string, withLabels = labelled) =>
    onChange({ paragraphs: t.split(/\n[ \t]*\n/).map((x, i) => ({ text: x, ...(withLabels ? { label: String.fromCharCode(65 + i) } : {}) })) });
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="label">Passage title</label><input className="input" value={p.title} onChange={(e) => onChange({ title: e.target.value })} /></div>
        <div><label className="label">Line under the title</label><input className="input" value={p.subtitle ?? ""} placeholder="You should spend about 20 minutes on Questions 1–13…" onChange={(e) => onChange({ subtitle: e.target.value })} /></div>
      </div>
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label className="label mb-0">Passage text <span className="font-normal text-slate-500">({words} words; leave a blank line between paragraphs)</span></label>
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={labelled} onChange={(e) => setText(text, e.target.checked)} /> Label paragraphs A, B, C…</label>
        </div>
        <textarea className="input min-h-72 leading-relaxed" value={text} onChange={(e) => setText(e.target.value)} />
      </div>
    </div>
  );
}

function PartFields({ p, onChange }: { p: ListeningPart; onChange: (patch: Partial<ListeningPart>) => void }) {
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="label">Part title</label><input className="input" value={p.title} onChange={(e) => onChange({ title: e.target.value })} /></div>
        <div><label className="label">Context (shown to candidates)</label><input className="input" value={p.context ?? ""} placeholder="A man is phoning a hotel…" onChange={(e) => onChange({ context: e.target.value })} /></div>
      </div>
      <MediaField label="Audio file (MP3)" accept="audio/*" value={p.audioUrl} onChange={(audioUrl) => onChange({ audioUrl })} />
      <div>
        <label className="label">Transcript <span className="font-normal text-slate-500">(one line per speaker turn, e.g. “Woman: Good morning”. Shown in results. Read aloud by the browser if there is no audio file.)</span></label>
        <textarea className="input min-h-48 font-mono text-xs leading-6" value={p.transcript ?? ""} onChange={(e) => onChange({ transcript: e.target.value })} />
      </div>
    </div>
  );
}

function TaskFields({ t, onChange }: { t: WritingTask; onChange: (patch: Partial<WritingTask>) => void }) {
  const tableText = t.table ? [t.table.headers, ...t.table.rows].map((r) => r.join(" | ")).join("\n") : "";
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <div><label className="label">Task title</label><input className="input" value={t.title} onChange={(e) => onChange({ title: e.target.value })} /></div>
        <div><label className="label">Minimum words</label><input className="input" type="number" value={t.minWords} onChange={(e) => onChange({ minWords: Number(e.target.value) })} /></div>
        <div><label className="label">Suggested minutes</label><input className="input" type="number" value={t.suggestedMinutes} onChange={(e) => onChange({ suggestedMinutes: Number(e.target.value) })} /></div>
      </div>
      <div><label className="label">Question / prompt</label><textarea className="input min-h-40" value={t.prompt} onChange={(e) => onChange({ prompt: e.target.value })} /></div>
      <MediaField label="Chart, graph, map or diagram image (optional)" accept="image/*" value={t.image} onChange={(image) => onChange({ image })} />
      <div>
        <label className="label">Data table (optional) <span className="font-normal text-slate-500">first line is the header, cells separated by |</span></label>
        <textarea
          className="input font-mono text-xs"
          rows={4}
          value={tableText}
          onChange={(e) => {
            const rows = e.target.value.split("\n").filter((l) => l.trim()).map((l) => l.split("|").map((c) => c.trim()));
            onChange({ table: rows.length ? { caption: t.table?.caption, headers: rows[0], rows: rows.slice(1) } : undefined });
          }}
        />
      </div>
    </div>
  );
}
